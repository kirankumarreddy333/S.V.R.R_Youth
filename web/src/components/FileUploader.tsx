import React, { useState } from 'react';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from '../lib/firebase';
import { Upload, X, File, CheckCircle } from 'lucide-react';

interface FileUploaderProps {
  path: string;
  onUploadComplete: (url: string) => void;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ path, onUploadComplete }) => {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [url, setUrl] = useState('');

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setError('');
    
    const storageRef = ref(storage, `${path}/${Date.now()}_${selectedFile.name}`);
    const uploadTask = uploadBytesResumable(storageRef, selectedFile);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setProgress(progress);
      },
      (err) => {
        setError(err.message);
        setFile(null);
      },
      async () => {
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
        setUrl(downloadURL);
        onUploadComplete(downloadURL);
      }
    );
  };

  return (
    <div className="w-full">
      {!file && !url && (
        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border/50 rounded-xl cursor-pointer hover:bg-white/5 transition-colors bg-background">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <Upload className="w-8 h-8 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground"><span className="font-semibold text-primary">Click to upload</span> or drag and drop</p>
          </div>
          <input type="file" className="hidden" onChange={handleUpload} accept="image/*,application/pdf" />
        </label>
      )}

      {file && progress < 100 && (
        <div className="p-3 bg-white/5 rounded-lg border border-border flex items-center justify-between">
          <div className="flex items-center gap-3 w-full">
            <File size={20} className="text-muted-foreground" />
            <div className="w-full">
              <p className="text-sm font-medium truncate">{file.name}</p>
              <div className="w-full bg-background rounded-full h-1.5 mt-2">
                <div className="bg-primary h-1.5 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {url && (
        <div className="p-3 bg-green-500/10 rounded-lg border border-green-500/20 flex items-center justify-between">
          <div className="flex items-center gap-2 text-green-400">
            <CheckCircle size={20} />
            <span className="text-sm font-medium">Uploaded Successfully</span>
          </div>
          <button 
            type="button"
            onClick={() => { setFile(null); setUrl(''); onUploadComplete(''); }} 
            className="text-muted-foreground hover:text-red-400 p-1"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {error && <p className="text-sm text-red-500 mt-2">{error}</p>}
    </div>
  );
};
