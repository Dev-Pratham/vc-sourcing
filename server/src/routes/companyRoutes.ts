import express from 'express';
import { 
  getCompanies, 
  getCompany, 
  createCompany, 
  enrichCompany, 
  updateCompany,
  deleteCompany,
  bulkDeleteCompanies 
} from '../controllers/companyController.js';

const router = express.Router();

router.get('/', getCompanies);
router.post('/bulk-delete', bulkDeleteCompanies);
router.get('/:id', getCompany);
router.post('/', createCompany);
router.patch('/:id', updateCompany);
router.delete('/:id', deleteCompany);
router.post('/:id/enrich', enrichCompany);

export default router;
