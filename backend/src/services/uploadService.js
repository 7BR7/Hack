const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const uploadBufferToCloudinary = (buffer, folder = 'campusiq/maintenance') => {
  if (!isCloudinaryConfigured()) {
    return Promise.resolve({
      url: `data:image/png;base64,${buffer.toString('base64')}`,
      publicId: `local-${Date.now()}`,
    });
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => {
        if (error) return reject(error);
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
};

module.exports = { uploadBufferToCloudinary };
