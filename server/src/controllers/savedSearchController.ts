import { Request, Response } from 'express';
import SavedSearch from '../models/SavedSearch.js';

export const getSavedSearches = async (req: Request, res: Response) => {
  try {
    const searches = await SavedSearch.find().sort({ createdAt: -1 });
    res.json(searches);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const createSavedSearch = async (req: Request, res: Response) => {
  try {
    const search = new SavedSearch(req.body);
    const newSearch = await search.save();
    res.status(201).json(newSearch);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
};

export const deleteSavedSearch = async (req: Request, res: Response) => {
  try {
    await SavedSearch.findByIdAndDelete(req.params.id);
    res.json({ message: 'Saved search deleted' });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};
