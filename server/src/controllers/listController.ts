import { Request, Response } from 'express';
import List from '../models/List.js';
import Company from '../models/Company.js';

export const getLists = async (req: Request, res: Response) => {
  try {
    const lists = await List.find().populate('companies');
    res.json(lists);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const createList = async (req: Request, res: Response) => {
  try {
    const list = new List(req.body);
    const newList = await list.save();
    res.status(201).json(newList);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
};

export const addCompanyToList = async (req: Request, res: Response) => {
  try {
    const { listId, companyId } = req.params;
    const list = await List.findById(listId);
    if (!list) return res.status(404).json({ message: 'List not found' });

    if (!list.companies.includes(companyId as any)) {
      list.companies.push(companyId as any);
      await list.save();

      // Also update the company's lists array for bidirectional tracking
      await Company.findByIdAndUpdate(companyId, { $addToSet: { lists: list.name } });
    }
    
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const removeCompanyFromList = async (req: Request, res: Response) => {
  try {
    const { listId, companyId } = req.params;
    const list = await List.findById(listId);
    if (!list) return res.status(404).json({ message: 'List not found' });

    list.companies = list.companies.filter(id => id.toString() !== companyId);
    await list.save();
    
    // Update company
    await Company.findByIdAndUpdate(companyId, { $pull: { lists: list.name } });

    res.json(list);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};
