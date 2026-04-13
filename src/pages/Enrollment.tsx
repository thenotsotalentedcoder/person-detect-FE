import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  UserPlus, 
  UploadSimple, 
  CheckCircle, 
  CircleNotch,
  IdentificationBadge,
  GraduationCap,
  Building,
  User,
  Plus
} from '@phosphor-icons/react';
import { enrollStudent } from '../api';

export default function Enrollment() {
  const [formData, setFormData] = useState({
    name: '',
    roll_number: '',
    batch: '',
    department: 'Computer Science'
  });
  const [file, setFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setIsSubmitting(true);
    try {
      // This now sends the whole formData object: name, roll_number, etc.
      // The backend handles database insertion and biometric enrollment in one go.
      await enrollStudent(formData, file);
      
      setSuccess(true);
      setTimeout(() => setSuccess(false), 4000);
      
      // Clear form on success
      setFormData({ name: '', roll_number: '', batch: '', department: 'Computer Science' });
      setFile(null);
      setImagePreview(null);
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.error || "Registration failed. Please check inputs.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-14 h-14 rounded-card bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-lg shadow-primary/5">
          <UserPlus size={32} weight="duotone" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white mb-1">Identity Enrollment</h1>
          <p className="text-text-muted text-[11px] font-bold uppercase tracking-widest">Administrative Registration Portal</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left: Demographics (3/5) */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-surface rounded-card border border-border p-8 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity">
              <IdentificationBadge size={120} weight="bold" />
            </div>
            
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-text-muted mb-8 flex items-center gap-2">
              <IdentificationBadge size={16} weight="bold" className="text-primary" />
              Primary Personnel Data
            </h2>

            <div className="space-y-6 relative z-10">
              <div className="space-y-2">
                <label className="block text-[10px] font-bold text-text-muted uppercase tracking-wider ml-1">Full Legal Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" weight="bold" />
                  <input 
                    required
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter official student name"
                    className="w-full bg-background/50 border border-border rounded-button h-12 pl-12 pr-4 text-sm focus:border-primary/50 focus:bg-background outline-none transition-all placeholder:text-border"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-text-muted uppercase tracking-wider ml-1">Student Roll Number</label>
                  <input 
                    required
                    name="roll_number"
                    value={formData.roll_number}
                    onChange={handleInputChange}
                    placeholder="e.g. CT-23045"
                    className="w-full bg-background/50 border border-border rounded-button h-12 px-4 text-sm font-mono focus:border-primary/50 focus:bg-background outline-none transition-all placeholder:text-border text-primary"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-text-muted uppercase tracking-wider ml-1">Admission Batch</label>
                  <div className="relative">
                    <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" weight="bold" />
                    <input 
                      required
                      name="batch"
                      value={formData.batch}
                      onChange={handleInputChange}
                      placeholder="e.g. 2023"
                      className="w-full bg-background/50 border border-border rounded-button h-12 pl-12 pr-4 text-sm focus:border-primary/50 focus:bg-background outline-none transition-all placeholder:text-border"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-bold text-text-muted uppercase tracking-wider ml-1">Institutional Department</label>
                <div className="relative">
                  <Building className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" weight="bold" />
                  <select 
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    className="w-full bg-background/50 border border-border rounded-button h-12 pl-12 pr-4 text-sm focus:border-primary/50 focus:bg-background outline-none transition-all appearance-none"
                  >
                    <option>Computer Science</option>
                    <option>Software Engineering</option>
                    <option>BCIT</option>
                    <option>Information Technology</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <button 
            type="submit"
            disabled={isSubmitting || !file}
            className={`
              w-full h-12 rounded-button font-bold text-sm tracking-widest uppercase transition-all flex items-center justify-center gap-3
              ${success 
                ? 'bg-success text-white shadow-[0_8px_20px_rgba(34,197,94,0.3)]' 
                : (!file || isSubmitting)
                  ? 'bg-border text-text-muted cursor-not-allowed opacity-50'
                  : 'bg-gradient-to-br from-primary to-[#3b7bd9] text-white hover:brightness-110 active:scale-[0.99] shadow-[0_8px_20px_rgba(79,142,247,0.2)]'}
            `}
          >
            {isSubmitting ? (
              <CircleNotch size={20} className="animate-spin" weight="bold" />
            ) : success ? (
              <CheckCircle size={20} weight="bold" />
            ) : (
              <UserPlus size={20} weight="bold" />
            )}
            {isSubmitting ? 'Registering Identity...' : success ? 'Successfully Enrolled' : 'Complete Registration'}
          </button>
        </div>

        {/* Right: Identity Verification Photo (2/5) */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-surface rounded-card border border-border p-6 flex-1 flex flex-col shadow-sm">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-text-muted mb-6 flex items-center gap-2">
              <UploadSimple size={16} weight="bold" className="text-primary" />
              Official Identification Photo
            </h2>

            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`
                flex-1 rounded-card dashed-border flex flex-col items-center justify-center cursor-pointer group transition-all relative overflow-hidden
                ${imagePreview ? 'border-none bg-background' : 'hover:bg-primary/[0.02]'}
              `}
            >
              {imagePreview ? (
                <div className="w-full h-full p-3 flex flex-col gap-3">
                  <div className="flex-1 relative">
                    <img src={imagePreview} className="w-full h-full object-cover rounded-sm border border-border shadow-xl ring-4 ring-background/50" />
                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-background/80 to-transparent flex items-end justify-center pb-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="px-3 py-1 bg-white text-[10px] font-black text-background rounded-full uppercase shadow-2xl tracking-tighter">Replace Identity Image</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4 py-12">
                  <div className="w-16 h-16 rounded-full bg-border/20 flex items-center justify-center group-hover:bg-primary/5 transition-all">
                    <Plus size={32} weight="duotone" className="text-border group-hover:text-primary transition-colors" />
                  </div>
                  <div className="text-center px-4">
                    <p className="text-text-muted text-[10px] font-bold uppercase tracking-[0.2em]">Capture Sample</p>
                    <p className="text-[9px] text-text-muted/40 mt-2 italic">Ensure frontal view with neutral lighting</p>
                  </div>
                </div>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                onChange={handleFileChange} 
                accept="image/*" 
              />
            </div>
            
            <div className="mt-6 p-4 bg-[#0F1117] rounded-button border-l-2 border-warning/50">
              <p className="text-[10px] text-text-muted/80 leading-relaxed font-medium">
                Identity enrollment will link this image's unique biometric features to the selected record ID.
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
