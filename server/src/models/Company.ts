import mongoose, { Schema, Document } from 'mongoose';

export interface ISignal {
  type: string;
  description: string;
  date: Date;
}

export interface ICompany extends Document {
  name: string;
  website: string;
  description: string;
  summary?: string;
  whatTheyDo?: string[];
  keywords?: string[];
  derivedSignals?: string[];
  sources?: { url: string; timestamp: Date }[];
  logo?: string;
  sector: string;
  stage: string;
  location: string;
  fundingTotal?: string;
  thesisScore?: number;
  signals: ISignal[];
  notes: string;
  isSaved: boolean;
  lists: string[];
}

const SignalSchema: Schema = new Schema({
  type: { type: String, required: true },
  description: { type: String, required: true },
  date: { type: Date, default: Date.now },
});

const SourceSchema: Schema = new Schema({
  url: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const CompanySchema: Schema = new Schema({
  name: { type: String, required: true },
  website: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  summary: { type: String },
  whatTheyDo: [{ type: String }],
  keywords: [{ type: String }],
  derivedSignals: [{ type: String }],
  sources: [SourceSchema],
  logo: { type: String },
  sector: { type: String, required: true },
  stage: { type: String, required: true },
  location: { type: String, required: true },
  fundingTotal: { type: String },
  thesisScore: { type: Number, default: 0 },
  signals: [SignalSchema],
  notes: { type: String, default: '' },
  isSaved: { type: Boolean, default: false },
  lists: [{ type: String }], // List names or IDs
}, { timestamps: true });

export default mongoose.model<ICompany>('Company', CompanySchema);
