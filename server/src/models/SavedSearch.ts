import mongoose, { Schema, Document } from 'mongoose';

export interface ISavedSearch extends Document {
  name: string;
  filters: {
    sector?: string;
    stage?: string;
    location?: string;
    search?: string;
  };
}

const SavedSearchSchema: Schema = new Schema({
  name: { type: String, required: true },
  filters: {
    sector: { type: String },
    stage: { type: String },
    location: { type: String },
    search: { type: String },
  },
}, { timestamps: true });

export default mongoose.model<ISavedSearch>('SavedSearch', SavedSearchSchema);
