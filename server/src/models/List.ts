import mongoose, { Schema, Document } from 'mongoose';

export interface IList extends Document {
  name: string;
  description: string;
  companies: mongoose.Types.ObjectId[];
}

const ListSchema: Schema = new Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String },
  companies: [{ type: Schema.Types.ObjectId, ref: 'Company' }],
}, { timestamps: true });

export default mongoose.model<IList>('List', ListSchema);
