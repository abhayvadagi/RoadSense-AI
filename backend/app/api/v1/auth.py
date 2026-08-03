from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.core.security import (
    get_password_hash, verify_password, create_access_token, 
    create_refresh_token, decode_token, generate_random_token
)
from app.db.models import User, RefreshToken
from app.schemas.auth import (
    UserRegister, UserLogin, TokenResponse, RefreshTokenRequest, 
    ForgotPasswordRequest, ResetPasswordRequest, VerifyEmailRequest, MessageResponse
)

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register_user(user_in: UserRegister, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == user_in.email))
    existing_user = result.scalars().first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email address is already registered."
        )

    verification_token = generate_random_token()

    new_user = User(
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        full_name=user_in.full_name,
        role=user_in.role or "driver",
        is_verified=False,
        email_verification_token=verification_token
    )
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    # Issue access and refresh tokens
    access_token = create_access_token(subject=new_user.id, role=new_user.role)
    refresh_token_str, expires_at = create_refresh_token(subject=new_user.id)

    db_refresh_token = RefreshToken(
        user_id=new_user.id,
        token=refresh_token_str,
        expires_at=expires_at
    )
    db.add(db_refresh_token)
    await db.commit()

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token_str,
        user_id=new_user.id,
        email=new_user.email,
        full_name=new_user.full_name,
        role=new_user.role,
        is_verified=new_user.is_verified
    )

@router.post("/login", response_model=TokenResponse)
async def login_user(user_in: UserLogin, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == user_in.email))
    user = result.scalars().first()
    if not user or not verify_password(user_in.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password."
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is deactivated."
        )

    access_token = create_access_token(subject=user.id, role=user.role)
    refresh_token_str, expires_at = create_refresh_token(subject=user.id)

    db_refresh_token = RefreshToken(
        user_id=user.id,
        token=refresh_token_str,
        expires_at=expires_at
    )
    db.add(db_refresh_token)
    await db.commit()

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token_str,
        user_id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        is_verified=user.is_verified
    )

@router.post("/refresh", response_model=TokenResponse)
async def refresh_access_token(body: RefreshTokenRequest, db: AsyncSession = Depends(get_db)):
    payload = decode_token(body.refresh_token)
    user_id = payload.get("sub")
    token_type = payload.get("type")

    if not user_id or token_type != "refresh":
        raise HTTPException(status_code=401, detail="Invalid refresh token payload.")

    # Check refresh token status in DB
    res = await db.execute(select(RefreshToken).where(RefreshToken.token == body.refresh_token))
    stored_token = res.scalars().first()

    if not stored_token or stored_token.is_revoked or stored_token.expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Refresh token is expired or revoked.")

    user_res = await db.execute(select(User).where(User.id == user_id))
    user = user_res.scalars().first()
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="User account is inactive or missing.")

    # Revoke old refresh token & issue new pair
    stored_token.is_revoked = True

    new_access_token = create_access_token(subject=user.id, role=user.role)
    new_refresh_token_str, new_expires_at = create_refresh_token(subject=user.id)

    new_db_token = RefreshToken(
        user_id=user.id,
        token=new_refresh_token_str,
        expires_at=new_expires_at
    )
    db.add(new_db_token)
    await db.commit()

    return TokenResponse(
        access_token=new_access_token,
        refresh_token=new_refresh_token_str,
        user_id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        is_verified=user.is_verified
    )

@router.post("/verify-email", response_model=MessageResponse)
async def verify_email(body: VerifyEmailRequest, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(User).where(User.email_verification_token == body.token))
    user = res.scalars().first()
    if not user:
        raise HTTPException(status_code=400, detail="Invalid email verification token.")

    user.is_verified = True
    user.email_verification_token = None
    await db.commit()

    return MessageResponse(message="Email address verified successfully.")

@router.post("/forgot-password", response_model=MessageResponse)
async def forgot_password(body: ForgotPasswordRequest, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(User).where(User.email == body.email))
    user = res.scalars().first()
    if not user:
        # Return success for security to prevent user enumeration
        return MessageResponse(message="If account exists, password reset instructions have been generated.")

    reset_token = generate_random_token()
    user.reset_password_token = reset_token
    user.reset_password_expires_at = datetime.now(timezone.utc) + timedelta(hours=1)
    await db.commit()

    return MessageResponse(message=f"Password reset token generated: {reset_token}")

@router.post("/reset-password", response_model=MessageResponse)
async def reset_password(body: ResetPasswordRequest, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(User).where(User.reset_password_token == body.token))
    user = res.scalars().first()

    if not user or not user.reset_password_expires_at or user.reset_password_expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Invalid or expired reset password token.")

    user.hashed_password = get_password_hash(body.new_password)
    user.reset_password_token = None
    user.reset_password_expires_at = None
    await db.commit()

    return MessageResponse(message="Password reset successfully. You may now log in with your new password.")

@router.post("/logout", response_model=MessageResponse)
async def logout_user(body: RefreshTokenRequest, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(RefreshToken).where(RefreshToken.token == body.refresh_token))
    token_obj = res.scalars().first()
    if token_obj:
        token_obj.is_revoked = True
        await db.commit()
    return MessageResponse(message="Logged out successfully.")
