import { Request, Response } from 'express';
import Company from '../models/Company.js';
import { enrichCompanyService } from '../services/enrichmentService.js';

export const getCompanies = async (req: Request, res: Response) => {
  try {
    const { sector, stage, location, search, sort = 'createdAt', order = 'desc', page = 1, limit = 10 } = req.query;

    const query: any = {};
    if (sector) query.sector = sector;
    if (stage) query.stage = stage;
    if (location) query.location = location;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { sector: { $regex: search, $options: 'i' } },
        { 'signals.description': { $regex: search, $options: 'i' } },
        { 'signals.type': { $regex: search, $options: 'i' } },
      ];
    }

    const sortOptions: any = {};
    sortOptions[sort as string] = order === 'desc' ? -1 : 1;

    const skip = (Number(page) - 1) * Number(limit);

    const companies = await Company.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(Number(limit));

    const total = await Company.countDocuments(query);

    res.json({
      companies,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getCompany = async (req: Request, res: Response) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ message: 'Company not found' });
    res.json(company);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const createCompany = async (req: Request, res: Response) => {
  const company = new Company(req.body);
  try {
    const newCompany = await company.save();
    res.status(201).json(newCompany);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
};

export const updateCompany = async (req: Request, res: Response) => {
  try {
    const updatedCompany = await Company.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedCompany) return res.status(404).json({ message: 'Company not found' });
    res.json(updatedCompany);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
};

export const enrichCompany = async (req: Request, res: Response) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ message: 'Company not found' });

    const enrichedData = await enrichCompanyService(company.website);

    const updatedCompany = await Company.findByIdAndUpdate(
      req.params.id,
      { 
        ...enrichedData,
        $push: { 
          sources: { 
            url: company.website, 
            timestamp: new Date() 
          } 
        }
      },
      { new: true }
    );

    res.json(updatedCompany);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteCompany = async (req: Request, res: Response) => {
  try {
    const company = await Company.findByIdAndDelete(req.params.id);
    if (!company) return res.status(404).json({ message: 'Company not found' });
    res.json({ message: 'Company deleted' });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const bulkDeleteCompanies = async (req: Request, res: Response) => {
  try {
    const { ids } = req.body;
    await Company.deleteMany({ _id: { $in: ids } });
    res.json({ message: 'Companies deleted' });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};
