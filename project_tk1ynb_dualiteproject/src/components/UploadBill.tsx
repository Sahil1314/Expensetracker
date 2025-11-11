import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, Camera, Sparkles, AlertCircle, Loader2 } from 'lucide-react';
import { extractBillDataFromImage } from '../utils/aiExtraction';
import BillForm from './BillForm';
import { BillFormData } from '../types/bill';

interface UploadBillProps {
  onBillAdded: () => void;
}

const UploadBill: React.FC<UploadBillProps> = ({ onBillAdded }) => {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedData, setExtractedData] = useState<BillFormData | null>(null);
  const [extractionError, setExtractionError] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setExtractionError('');
      setExtractedData(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleImageSelect(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      handleImageSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleExtractWithAI = async () => {
    if (!selectedImage) return;

    setIsExtracting(true);
    setExtractionError('');

    try {
      const data = await extractBillDataFromImage(selectedImage);
      setExtractedData({
        title: data.title || '',
        description: data.description || '',
        amount: data.amount?.toString() || '',
        category: data.category
      });
    } catch (error) {
      setExtractionError(
        'AI extraction failed. Please enter the details manually or check if your API key is configured correctly.'
      );
    } finally {
      setIsExtracting(false);
    }
  };

  const handleManualEntry = () => {
    setExtractedData({
      title: '',
      description: '',
      amount: '',
      category: 'Other'
    });
  };

  const handleReset = () => {
    setSelectedImage(null);
    setImagePreview('');
    setExtractedData(null);
    setExtractionError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  if (extractedData) {
    return (
      <BillForm
        initialData={extractedData}
        imageUrl={imagePreview}
        onSuccess={() => {
          handleReset();
          onBillAdded();
        }}
        onCancel={handleReset}
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <Camera className="w-7 h-7 text-indigo-600" />
          Upload Bill
        </h2>

        {!selectedImage ? (
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`relative border-2 border-dashed rounded-xl p-8 md:p-12 text-center transition-all duration-200 ${
              isDragging
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="cursor-pointer flex flex-col items-center gap-4"
            >
              <div className="w-16 h-16 md:w-20 md:h-20 bg-indigo-100 rounded-full flex items-center justify-center">
                <Upload className="w-8 h-8 md:w-10 md:h-10 text-indigo-600" />
              </div>
              <div>
                <p className="text-lg md:text-xl font-semibold text-gray-700 mb-2">
                  Drop your bill image here
                </p>
                <p className="text-sm text-gray-500">or click to browse</p>
              </div>
              <button
                type="button"
                className="mt-4 px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
              >
                Choose Image
              </button>
            </label>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="relative rounded-xl overflow-hidden bg-gray-100 min-h-[24rem] flex items-center justify-center">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Bill preview"
                  className="w-full max-h-96 object-contain"
                />
              ) : (
                <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
              )}
            </div>

            {extractionError && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg"
              >
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-amber-800">{extractionError}</p>
              </motion.div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleExtractWithAI}
                disabled={isExtracting}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isExtracting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Extracting...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Extract with AI
                  </>
                )}
              </button>
              <button
                onClick={handleManualEntry}
                disabled={isExtracting}
                className="flex-1 px-6 py-3 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors disabled:opacity-50"
              >
                Enter Manually
              </button>
            </div>

            <button
              onClick={handleReset}
              className="w-full px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Choose Different Image
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default UploadBill;
