import ImageUpload from '@/components/ImageUpload.jsx';

// Il faut être connecté. L'image arrive aussi dans le feed (page /images).
export default function ImageUploadDemo() {
  return <ImageUpload onUploaded={(image) => console.log('Image en ligne :', image.url)} />;
}
