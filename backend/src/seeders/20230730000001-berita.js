'use strict';
const { v4: uuidv4 } = require('uuid');

const AUTHOR_ID = 'e8d82498-5965-484c-a4d9-b058c1057e07'; // Ganti dengan ID user admin jika perlu
const CATEGORY_ID = '703699e7-cdad-47c1-bd32-9b30c0ce2ceb'; // Ganti dengan ID kategori jika ada
module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.bulkInsert('Articles', [
      {
        id: uuidv4(),
        title: 'Teknologi AI di Indonesia',
        slug: 'teknologi-ai-di-indonesia',
        content: 'Perkembangan teknologi AI di Indonesia semakin pesat dengan banyaknya startup baru dan dukungan pemerintah.',
        image: '',
        published: true,
        viewCount: 10,
        publishedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        title: 'Digitalisasi Sekolah',
        slug: 'digitalisasi-sekolah',
        content: 'Program ini bertujuan meningkatkan literasi digital di kalangan pelajar.',
        image: '',
        published: true,
        viewCount: 5,
        publishedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete('Articles', null, {});
  }
};
