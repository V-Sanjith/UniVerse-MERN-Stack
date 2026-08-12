const MarketplaceListing = require('../models/MarketplaceListing');
const { getIsInMemory, getStore } = require('../config/db');

const getListings = async (req, res) => {
  try {
    const { search, category, condition, status, page = 1, limit = 12 } = req.query;

    if (getIsInMemory()) {
      const store = getStore();
      let list = [...store.marketplace];

      if (search) {
        const regex = new RegExp(search, 'i');
        list = list.filter((item) => regex.test(item.title) || regex.test(item.description));
      }

      if (category && category !== 'All') {
        list = list.filter((item) => item.category === category);
      }

      if (condition && condition !== 'All') {
        list = list.filter((item) => item.condition === condition);
      }

      const total = list.length;
      const startIndex = (page - 1) * limit;
      const paginated = list.slice(startIndex, startIndex + Number(limit));

      return res.json({
        listings: paginated,
        page: Number(page),
        pages: Math.ceil(total / limit),
        total,
      });
    }

    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (condition && condition !== 'All') {
      query.condition = condition;
    }

    const count = await MarketplaceListing.countDocuments(query);
    const listings = await MarketplaceListing.find(query)
      .populate('seller', 'fullName avatar department year email phone')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    return res.json({
      listings,
      page: Number(page),
      pages: Math.ceil(count / limit),
      total: count,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getListingById = async (req, res) => {
  try {
    if (getIsInMemory()) {
      const store = getStore();
      const listing = store.marketplace.find((item) => item._id.toString() === req.params.id.toString());
      if (!listing) return res.status(404).json({ message: 'Listing not found' });
      return res.json(listing);
    }

    const listing = await MarketplaceListing.findById(req.params.id).populate('seller', 'fullName avatar department year email phone bio');
    if (!listing) {
      return res.status(404).json({ message: 'Marketplace listing not found' });
    }
    return res.json(listing);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const createListing = async (req, res) => {
  try {
    const { title, description, price, category, condition, images } = req.body;

    if (!title || !description || price === undefined || !category) {
      return res.status(400).json({ message: 'Please provide title, description, price, and category' });
    }

    if (getIsInMemory()) {
      const store = getStore();
      const newListing = {
        _id: `mkt_${Date.now()}`,
        title,
        description,
        price: Number(price),
        category,
        condition: condition || 'Like New',
        status: 'Available',
        images: images && images.length ? images : ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80'],
        seller: req.user,
        createdAt: new Date(),
      };
      store.marketplace.unshift(newListing);
      return res.status(201).json(newListing);
    }

    const listing = await MarketplaceListing.create({
      title,
      description,
      price: Number(price),
      category,
      condition: condition || 'Like New',
      images: images && images.length ? images : ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80'],
      seller: req.user._id,
      status: 'Available',
    });

    const populatedListing = await MarketplaceListing.findById(listing._id).populate('seller', 'fullName avatar department year email');

    return res.status(201).json(populatedListing);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const updateListing = async (req, res) => {
  try {
    if (getIsInMemory()) {
      const store = getStore();
      const listing = store.marketplace.find((item) => item._id.toString() === req.params.id.toString());
      if (!listing) return res.status(404).json({ message: 'Listing not found' });
      listing.title = req.body.title || listing.title;
      listing.description = req.body.description || listing.description;
      if (req.body.price !== undefined) listing.price = Number(req.body.price);
      return res.json(listing);
    }

    const listing = await MarketplaceListing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    listing.title = req.body.title || listing.title;
    listing.description = req.body.description || listing.description;
    if (req.body.price !== undefined) listing.price = Number(req.body.price);

    const updated = await listing.save();
    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const deleteListing = async (req, res) => {
  try {
    if (getIsInMemory()) {
      const store = getStore();
      store.marketplace = store.marketplace.filter((item) => item._id.toString() !== req.params.id.toString());
      return res.json({ message: 'Listing deleted successfully' });
    }

    await MarketplaceListing.deleteOne({ _id: req.params.id });
    return res.json({ message: 'Listing deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { getListings, getListingById, createListing, updateListing, deleteListing };
