import cloudinary from "../config/cloudinary";

// Upload 1 ảnh từ buffer
export const uploadImageBuffer = async (
  file: Express.Multer.File,
  folder: string = "uploads"
): Promise<{ public_id: string; secure_url: string }> => {
  try {
    // Convert thành base64
    const base64 = file.buffer.toString("base64");
    const dataUri = `data:${file.mimetype};base64,${base64}`;

    // Upload Cloudinary
    const result = await cloudinary.uploader.upload(dataUri, {
      folder,
      resource_type: "image",
    });

    return {
      public_id: result.public_id,
      secure_url: result.secure_url,
    };
  } catch (err) {
    console.error("Upload buffer error:", err);
    throw new Error("Upload image failed");
  }
};

// Upload nhiều ảnh từ buffer
export const uploadMultipleBufferImages = async (
  files: Express.Multer.File[],
  folder: string = "uploads"
): Promise<{ public_id: string; secure_url: string }[]> => {
  const results = [];

  for (const file of files) {
    const uploaded = await uploadImageBuffer(file, folder);
    results.push(uploaded);
  }

  return results;
};

// Xoá ảnh Cloudinary
export const deleteImage = async (publicId: string): Promise<boolean> => {
  try {
    await cloudinary.uploader.destroy(publicId, { invalidate: true });
    return true;
  } catch (err) {
    console.error("Cloudinary delete error:", err);
    return false;
  }
};
