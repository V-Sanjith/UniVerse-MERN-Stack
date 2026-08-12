const mongoose = require('mongoose');

const marketplaceListingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    category: {
      type: String,
      required: true,
      enum: ['Books', 'Electronics', 'Furniture', 'Accessories', 'Calculators', 'Other'],
      default: 'Books',
    },
    condition: {
      type: String,
      required: true,
      enum: ['Brand New', 'Like New', 'Good', 'Fair'],
      default: 'Like New',
    },
    status: {
      type: String,
      enum: ['Available', 'Sold'],
      default: 'Available',
    },
    images: [{ type: String }],
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    savedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('MarketplaceListing', marketplaceListingSchema);
