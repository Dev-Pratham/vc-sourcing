import express from 'express';
import { getLists, createList, addCompanyToList, removeCompanyFromList } from '../controllers/listController.js';

const router = express.Router();

router.get('/', getLists);
router.post('/', createList);
router.post('/:listId/companies/:companyId', addCompanyToList);
router.delete('/:listId/companies/:companyId', removeCompanyFromList);

export default router;
