import { Readable } from "stream";
import { cloudinary } from "../config/cloudinary";
import { env } from "../config/env";

export const uploadBuffer = async (file: Express.Multer.File, folder = "computing-mind-pms") => {
  if (!env.CLOUDINARY_CLOUD_NAME) {
    return {
      url: `local://${file.originalname}`,
      publicId: undefined
    };
  }

  return new Promise<{ url: string; publicId?: string }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder, resource_type: "auto" }, (error, result) => {
      if (error || !result) return reject(error);
      resolve({ url: result.secure_url, publicId: result.public_id });
    });
    Readable.from(file.buffer).pipe(stream);
  });
};
