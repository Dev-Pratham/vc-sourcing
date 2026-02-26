import express from 'express';
import { getSavedSearches, createSavedSearch, deleteSavedSearch } from '../controllers/savedSearchController.js';

const router = express.Router();

router.get('/', getSavedSearches);
router.post('/', createSavedSearch);
router.delete('/:id', deleteSavedSearch);

export default router;
