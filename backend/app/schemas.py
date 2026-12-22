from pydantic import BaseModel, Field


class AuthenticatedUser(BaseModel):
    id: str
    email: str | None = None
    access_token: str


class DatasetRequest(BaseModel):
    file_id: str = Field(..., min_length=1)


class AskRequest(BaseModel):
    file_id: str = Field(..., min_length=1)
    question: str = Field(..., min_length=1, max_length=2000)


class SettingsUpdateRequest(BaseModel):
    theme: str | None = Field(default=None, pattern="^(dark|light)$")
    notifications: bool | None = None
    auto_save: bool | None = None
