'use strict';
const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.bulkInsert('Categories', [
     {
        id: 1(),
        name: 'Semua Jurusan',
        slug: 'semua-jurusan',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 2(),
        name: 'Rekayasa Perangkat Lunak',
        slug: 'rpl',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 3(),
        name: 'Desain Komunikasi Visual',
        slug: 'dkv',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 4(),
        name: 'Teknik Komputer dan Jaringan',
        slug: 'tkj',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 5(),
        name: 'Teknik Kendaraan Ringan',
        slug: 'tkr',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 6(),
        name: 'Teknik Sepeda Motor',
        slug: 'tsm',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 7(),
        name: 'Agribisnis Perbenihan Tanaman',
        slug: 'apt',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 8(),
        name: 'Agribisnis Tanaman Pangan dan Holtikultura',
        slug: 'atph',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete('Categories', null, {});
  }
};