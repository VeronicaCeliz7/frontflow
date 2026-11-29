const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

export interface CloudinaryUploadResult {
  url: string;
  publicId: string;
  tipo: 'image' | 'video';
}

export const subirArchivoACloudinary = async (
  file: File,
): Promise<CloudinaryUploadResult> => {
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
    throw new Error('Faltan configurar las variables de entorno de Cloudinary');
  }

  const tipo: 'image' | 'video' = file.type.startsWith('image/') ? 'image' : 'video';
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

  const url = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/${tipo}/upload`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.error?.message || 'Error al subir archivo');
    }

    return {
      url: data.secure_url,
      publicId: data.public_id,
      tipo,
    };
  } catch (error) {
    console.error('Error en Cloudinary:', error);
    throw error;
  }
};