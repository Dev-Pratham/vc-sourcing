import mongoose from 'mongoose';
import Company from './models/Company.js';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/vc-sourcing';

const mockCompanies = [
  {
    name: 'TechFlow',
    website: 'https://techflow.io',
    description: 'Automation platform for engineering workflows.',
    sector: 'SaaS',
    stage: 'Series A',
    location: 'San Francisco, CA',
    fundingTotal: '$12M',
    signals: [
      { type: 'Hiring', description: 'Hiring for 10+ engineering roles', date: new Date('2024-02-15') },
      { type: 'Product', description: 'Launched v2 of their core API', date: new Date('2024-01-20') }
    ],
    isSaved: false,
    lists: []
  },
  {
    name: 'GreenGrid',
    website: 'https://openai.com',
    description: 'Smart grid optimization using AI.',
    sector: 'Energy',
    stage: 'Seed',
    location: 'Austin, TX',
    fundingTotal: '$3.5M',
    signals: [
      { type: 'Partnership', description: 'Partnered with major Texas utility', date: new Date('2024-02-10') }
    ],
    isSaved: true,
    lists: ['Sustainability']
  },
  {
    name: 'HealthPulse',
    website: 'https://healthpulse.ai',
    description: 'Real-time patient monitoring for hospitals.',
    sector: 'HealthTech',
    stage: 'Series B',
    location: 'Boston, MA',
    fundingTotal: '$45M',
    signals: [
      { type: 'Regulatory', description: 'Received FDA clearance for PulseSense', date: new Date('2024-01-05') }
    ],
    isSaved: false,
    lists: ['HealthTech Top Picks']
  },
  {
    name: 'CyberShield',
    website: 'https://cybershield.security',
    description: 'Zero-trust security for distributed teams.',
    sector: 'Cybersecurity',
    stage: 'Late Stage',
    location: 'Tel Aviv, Israel',
    fundingTotal: '$120M',
    signals: [
      { type: 'Funding', description: 'Raised $80M in Series C', date: new Date('2023-11-12') }
    ],
    isSaved: false,
    lists: []
  },
  {
    name: 'RetailOps',
    website: 'https://retailops.com',
    description: 'Inventory management for omnichannel retailers.',
    sector: 'RetailTech',
    stage: 'Series A',
    location: 'New York, NY',
    fundingTotal: '$15M',
    signals: [
      { type: 'Expansion', description: 'Opened new HQ in Manhattan', date: new Date('2024-02-01') }
    ],
    isSaved: true,
    lists: []
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    await Company.deleteMany({});
    console.log('Cleared existing companies');

    await Company.insertMany(mockCompanies);
    console.log('Inserted mock companies');

    mongoose.disconnect();
    console.log('Seeding completed successfully');
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
};

seedDB();
