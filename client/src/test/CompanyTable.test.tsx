import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import CompanyTable from '../components/CompanyTable';
import { BrowserRouter } from 'react-router-dom';
import type { Company } from '../types';

const mockCompanies: Company[] = [
  {
    _id: '1',
    name: 'Test Co',
    website: 'https://test.co',
    description: 'A test company',
    sector: 'SaaS',
    stage: 'Seed',
    location: 'Remote',
    signals: [{ type: 'Hiring', description: 'Hiring developers', date: '2024-01-01' }],
    isSaved: false,
    lists: [],
    notes: '',
    createdAt: '',
    updatedAt: '',
    thesisScore: 85
  }
];

describe('CompanyTable', () => {
  it('renders company name and sector', () => {
    render(
      <BrowserRouter>
        <CompanyTable 
          companies={mockCompanies} 
          onToggleSave={() => {}} 
          selectedIds={[]}
          onSelectionChange={() => {}}
          onAddToList={() => {}}
          onBulkAddToList={() => {}}
          onOpenActions={() => {}}
        />
      </BrowserRouter>
    );
    expect(screen.getByText('Test Co')).toBeInTheDocument();
    expect(screen.getByText('SaaS')).toBeInTheDocument();
  });

  it('renders thesis score badge', () => {
    render(
      <BrowserRouter>
        <CompanyTable 
          companies={mockCompanies} 
          onToggleSave={() => {}} 
          selectedIds={[]}
          onSelectionChange={() => {}}
          onAddToList={() => {}}
          onBulkAddToList={() => {}}
          onOpenActions={() => {}}
        />
      </BrowserRouter>
    );
    expect(screen.getByText('85%')).toBeInTheDocument();
  });
});
