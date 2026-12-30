from typing import Annotated, Literal
from uuid import UUID
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

Slug = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")]
Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=150)]
Description = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=2500)]
Detail = Annotated[str, StringConstraints(strip_whitespace=True, max_length=250)]
Status = Literal["draft", "published", "archived"]


class Input(BaseModel):
    model_config = ConfigDict(extra="forbid")


class CategoryCreate(Input):
    slug: Slug
    name: Title


class CategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    slug: str
    name: str


class ProductCreate(Input):
    category_id: UUID
    slug: Slug
    title: Title
    description: Description
    local_intro: Annotated[str, StringConstraints(max_length=2500)] = ""
    advantages: list[Detail] = Field(default_factory=list, max_length=20)
    specifications: list[Detail] = Field(default_factory=list, max_length=20)
    applications: list[Detail] = Field(default_factory=list, max_length=20)
    status: Status = "draft"


class ProductOut(ProductCreate):
    model_config = ConfigDict(from_attributes=True)
    id: UUID


class PublicProductOut(ProductOut):
    image_urls: list[str] = Field(default_factory=list)


class VideoDraft(Input):
    slug: Slug
    title: Title
    description: Description


class VideoAdminOut(VideoDraft):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    status: Status
    media_id: UUID | None
    poster_id: UUID | None


class PublicVideo(BaseModel):
    slug: str
    title: str
    description: str
    video_url: str
    poster_url: str
    published_at: datetime
