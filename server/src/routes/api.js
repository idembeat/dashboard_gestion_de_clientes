const express = require('express');
const router = express.Router();

const clientsController = require('../controllers/clientsController');
const contactController = require('../controllers/contactController');

router.get('/clients', clientsController.getAll);
router.get('/clients/:id', clientsController.getById);
router.post('/clients', clientsController.create);
router.put('/clients/:id', clientsController.update);
router.delete('/clients/:id', clientsController.delete);

router.post('/contact', contactController.send);
router.get('/contact', contactController.list);

module.exports = router;
