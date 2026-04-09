import multer from 'multer'
import { v2 as cloudinary } from 'cloudinary'
import { UploadApiResponse } from 'cloudinary'

const storage = multer.memoryStorage()

export const uploadImage = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Faqat rasm fayllari qabul qilinadi'))
    }
    cb(null, true)
  },
})

export const uploadVideo = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('video/')) {
      return cb(new Error('Faqat video fayllari qabul qilinadi'))
    }
    cb(null, true)
  },
})

export const uploadAvatar = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Faqat rasm fayllari qabul qilinadi'))
    }
    cb(null, true)
  },
})

// Buffer → Cloudinary
export const uploadToCloudinary = (
  buffer: Buffer,
  options: object
): Promise<UploadApiResponse> => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error || !result) return reject(error || new Error('Upload muvaffaqiyatsiz'))
      resolve(result)
    })
    stream.end(buffer)
  })
}
