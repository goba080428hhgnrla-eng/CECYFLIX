const express = require('express');
const router = express.Router();

const Pelicula = require('../models/Pelicula');


router.get('/', async (req, res) => {

    try {

        const peliculas = await Pelicula.find();

        res.json(peliculas);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});


module.exports = router;