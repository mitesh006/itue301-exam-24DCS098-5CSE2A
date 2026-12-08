const express = require('express');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');

const router = express.Router();

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

function calculateCharge(weightKg, serviceType) {
  return Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1));
}

function generateTrackingId() {
  return `SP${Date.now()}${Math.floor(100 + Math.random() * 900)}`;
}

router.post(
  '/',
  authGuard,
  authorize('customer'),
  validateParcel,
  async (req, res, next) => {
    try {
      const { originHubId, destinationCity, weightKg, serviceType } = req.body;

      if (!originHubId) {
        return res.status(400).json({
          success: false,
          message: 'originHubId is required',
        });
      }

      const [hub, customer] = await Promise.all([
        Hub.findById(originHubId),
        Customer.findById(req.user.id).select('email').lean(),
      ]);

      if (!hub) {
        return res.status(400).json({
          success: false,
          message: 'Origin hub does not exist',
        });
      }

      if (hub.isOperational === false) {
        return res.status(400).json({
          success: false,
          message: 'Selected origin hub is currently non-operational',
        });
      }

      // Compute charge server-side, ignoring any client-sent charge
      const charge = calculateCharge(weightKg, serviceType);
      const trackingId = generateTrackingId();

      const parcel = await Parcel.create({
        trackingId,
        customerId: req.user.id,
        originHubId,
        destinationCity,
        weightKg,
        serviceType,
        charge,
        status: 'booked',
      });

      parcelEvents.emit('parcel-booked', {
        trackingId: parcel.trackingId,
        destinationCity: parcel.destinationCity,
        email: customer?.email || '',
      });

      return res.status(201).json({
        success: true,
        data: parcel,
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.get('/', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find()
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city')
      .populate('customerId', 'name email');

    return res.status(200).json({
      success: true,
      data: parcels,
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      data: parcels,
    });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own parcels',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only parcels with status "booked" can be cancelled',
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    return res.status(200).json({
      success: true,
      data: parcel,
    });
  } catch (err) {
    return next(err);
  }
});

router.patch(
  '/:id/status',
  authGuard,
  authorize('agent'),
  async (req, res, next) => {
    try {
      const parcel = await Parcel.findById(req.params.id);
      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: 'Parcel not found',
        });
      }

      const currentIndex = FLOW.indexOf(parcel.status);
      const newIndex = FLOW.indexOf(req.body?.status);

      if (currentIndex === -1 || newIndex !== currentIndex + 1) {
        return res.status(400).json({
          success: false,
          message:
            'Status transition must advance strictly one step forward along booked -> in-transit -> out-for-delivery -> delivered',
        });
      }

      parcel.status = FLOW[newIndex];
      await parcel.save();

      return res.status(200).json({
        success: true,
        data: parcel,
      });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
