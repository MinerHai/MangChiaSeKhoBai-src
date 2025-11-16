import { Request, Response } from "express";
import { cleanHTML } from "../utils/sanitize";
import { Blog } from "../models/Blog";
import { Category } from "../models/Category";
import { deleteImage } from "../utils/cloudinary-util";
import cloudinary from "../config/cloudinary";
import mongoose from "mongoose";

/** Helper upload ảnh từ buffer */
const uploadImageFromBuffer = async (
  file: Express.Multer.File,
  folder: string
) => {
  const base64 = file.buffer.toString("base64");
  const dataUri = `data:${file.mimetype};base64,${base64}`;

  const uploaded = await cloudinary.uploader.upload(dataUri, { folder });

  return {
    public_id: uploaded.public_id,
    secure_url: uploaded.secure_url,
  };
};

/** -------------------- TẠO BLOG -------------------- */
export const createBlog = async (req: Request, res: Response) => {
  try {
    const { title, content, tags, categoryId } = req.body;

    if (!title || !content)
      return res.status(400).json({ message: "Thiếu dữ liệu bắt buộc" });

    const slug = title.toLowerCase().trim().replace(/\s+/g, "-");
    const cleanContent = cleanHTML(content);

    let coverImage = undefined;

    if (req.file) {
      coverImage = await uploadImageFromBuffer(req.file, "blogs");
    }

    const blog = await Blog.create({
      author: req.user?.id,
      title,
      slug,
      content: cleanContent,
      tags,
      category: categoryId || undefined,
      coverImage,
    });

    res.status(201).json({
      message: "Tạo bài viết thành công",
      blog,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi tạo blog", error });
  }
};

/** -------------------- DANH SÁCH BLOG -------------------- */
export const getBlogs = async (req: Request, res: Response) => {
  try {
    const {
      category,
      search,
      tag,
      limit = 5,
      page = 1,
      published,
      sort = "-createdAt",
    } = req.query;

    const filter: any = {};

    if (category) {
      const cat = await Category.findOne({ slug: category });
      if (cat) filter.category = cat._id;
    }

    if (tag) filter.tags = { $in: [tag] };

    if (search) filter.title = { $regex: search, $options: "i" };

    if (published === "true") filter.isPublished = true;

    const skip = (Number(page) - 1) * Number(limit);

    const [blogs, total] = await Promise.all([
      Blog.find(filter)
        .populate("category", "name slug")
        .populate("author", "username email")
        .sort(sort as string)
        .skip(skip)
        .limit(Number(limit)),
      Blog.countDocuments(filter),
    ]);

    res.json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      blogs,
    });
  } catch (error: any) {
    console.error("❌ Lỗi khi lấy danh sách blog:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy danh sách blog",
      error: error.message,
    });
  }
};

/** -------------------- GET BY SLUG -------------------- */
export const getBlogBySlug = async (req: Request, res: Response) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug })
      .populate("category", "name slug")
      .populate("author", "username email");

    if (!blog)
      return res.status(404).json({ message: "Không tìm thấy bài viết" });

    res.json(blog);
  } catch (error) {
    res.status(500).json({ message: "Lỗi lấy bài viết", error });
  }
};

/** -------------------- GET BY ID -------------------- */
export const getBlogById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id!)) {
      return res.status(400).json({ message: "ID không hợp lệ" });
    }

    const blog = await Blog.findById(id)
      .populate("category", "name slug")
      .populate("author", "username email");

    if (!blog) return res.status(404).json({ message: "Không tìm thấy bài" });

    res.json(blog);
  } catch (error) {
    res.status(500).json({ message: "Lỗi lấy bài viết", error });
  }
};

/** -------------------- CẬP NHẬT BLOG -------------------- */
export const updateBlog = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, content, tags, categoryId } = req.body;

    const blog = await Blog.findById(id);
    if (!blog)
      return res.status(404).json({ message: "Không tìm thấy bài viết" });

    if (req.file) {
      if (blog.coverImage?.public_id) {
        await deleteImage(blog.coverImage.public_id);
      }

      blog.coverImage = await uploadImageFromBuffer(req.file, "blogs");
    }

    if (title) {
      blog.title = title;
      blog.slug = title.toLowerCase().trim().replace(/\s+/g, "-");
    }

    if (content) blog.content = cleanHTML(content);

    if (tags) blog.tags = Array.isArray(tags) ? tags : JSON.parse(tags);

    if (categoryId) blog.category = categoryId;

    await blog.save();

    res.json({
      message: "Cập nhật thành công",
      blog,
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi cập nhật", error });
  }
};

/** -------------------- XÓA BLOG -------------------- */
export const deleteBlog = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const blog = await Blog.findById(id);
    if (!blog)
      return res.status(404).json({ message: "Không tìm thấy bài viết" });

    if (blog.coverImage?.public_id) {
      await deleteImage(blog.coverImage.public_id);
    }

    await blog.deleteOne();

    res.json({ message: "Đã xóa bài viết" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi xóa blog", error });
  }
};

/** -------------------- PUBLISH -------------------- */
export const togglePublishBlog = async (req: Request, res: Response) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) return res.status(404).json({ message: "Không tìm thấy bài" });

    blog.isPublished = !blog.isPublished;
    await blog.save();

    res.json({
      message: blog.isPublished ? "Đã xuất bản" : "Đã gỡ bài viết",
      isPublished: blog.isPublished,
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi publish/unpublish", error });
  }
};
