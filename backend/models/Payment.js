module.exports = (sequelize, DataTypes) => {
  const Payment = sequelize.define('Payment', {
    id: { 
      type: DataTypes.INTEGER, 
      primaryKey: true, 
      autoIncrement: true 
    },
    
    // Order Reference
    orderId: { 
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Orders',
        key: 'id'
      }
    },
    
    // User Reference (for easier querying)
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id'
      }
    },
    
    // Payment Details
    paymentMethod: { 
      type: DataTypes.STRING, 
      allowNull: false,
      validate: {
        isIn: [['stripe', 'paypal', 'razorpay', 'credit_card', 'debit_card', 'cash', 'bank_transfer']]
      }
    },
    
    // Payment Gateway IDs
    paymentIntentId: { 
      type: DataTypes.STRING,
      unique: true
    },
    paymentSessionId: {
      type: DataTypes.STRING
    },
    
    // Financial Information
    amount: { 
      type: DataTypes.DECIMAL(10, 2), 
      allowNull: false,
      validate: {
        min: 0
      }
    },
    currency: { 
      type: DataTypes.STRING(3), 
      defaultValue: 'USD',
      validate: {
        len: [3, 3]
      }
    },
    
    // Payment Status
    status: { 
      type: DataTypes.STRING, 
      defaultValue: 'pending',
      validate: {
        isIn: [['pending', 'processing', 'paid', 'failed', 'cancelled', 'refunded', 'partially_refunded']]
      }
    },
    
    // Transaction Details
    transactionId: { 
      type: DataTypes.STRING 
    },
    gatewayTransactionId: {
      type: DataTypes.STRING
    },
    
    // Payment Breakdown
    subtotalAmount: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0
    },
    taxAmount: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0
    },
    shippingAmount: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0
    },
    discountAmount: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0
    },
    
    // Refund Information
    refundAmount: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0
    },
    refundReason: {
      type: DataTypes.TEXT
    },
    refundedAt: {
      type: DataTypes.DATE
    },
    
    // Payment Gateway Response Data
    paymentData: { 
      type: DataTypes.JSON 
    },
    gatewayResponse: {
      type: DataTypes.JSON
    },
    
    // Payment Metadata
    failureReason: {
      type: DataTypes.TEXT
    },
    attemptCount: {
      type: DataTypes.INTEGER,
      defaultValue: 1
    },
    
    // Timestamps for payment lifecycle
    paidAt: {
      type: DataTypes.DATE
    },
    failedAt: {
      type: DataTypes.DATE
    },
    
    // Receipt Information
    receiptUrl: {
      type: DataTypes.STRING
    },
    receiptNumber: {
      type: DataTypes.STRING
    }
  }, {
    timestamps: true,
    indexes: [
      {
        fields: ['orderId']
      },
      {
        fields: ['userId']
      },
      {
        fields: ['paymentIntentId']
      },
      {
        fields: ['status']
      },
      {
        fields: ['transactionId']
      }
    ]
  });

  Payment.associate = function(models) {
    Payment.belongsTo(models.Order, { 
      foreignKey: 'orderId',
      as: 'order'
    });
    Payment.belongsTo(models.User, { 
      foreignKey: 'userId',
      as: 'user'
    });
  };

  return Payment;
};