module.exports = (sequelize, DataTypes) => {
  const Order = sequelize.define('Order', {
    id: { 
      type: DataTypes.INTEGER, 
      primaryKey: true, 
      autoIncrement: true 
    },
    orderId: { 
      type: DataTypes.BIGINT,
      unique: true
    },
    orderNumber: { 
      type: DataTypes.STRING, 
      unique: true 
    },
    userId: { 
      type: DataTypes.INTEGER,
      allowNull: false 
    },
    status: { 
      type: DataTypes.STRING, 
      defaultValue: 'pending' 
    },
    
    // Order Items stored as JSON array
    orderItems: {
      // type: DataTypes.JSON,
      // allowNull: false,
      // defaultValue: []
      type: DataTypes.TEXT('long'),
      allowNull: false,
      get() {
        const rawValue = this.getDataValue('orderItems');
        try {
          return rawValue ? JSON.parse(rawValue) : [];
        } catch (e) {
          return [];
        }
      },
      set(val) {
        if (Array.isArray(val)) {
          this.setDataValue('orderItems', JSON.stringify(val));
        }
      }
    },
    
    // Financial Details
    subtotal: { 
      type: DataTypes.FLOAT, 
      allowNull: false 
    },
    taxAmount: { 
      type: DataTypes.FLOAT, 
      defaultValue: 0 
    },
    shippingAmount: { 
      type: DataTypes.FLOAT, 
      defaultValue: 0 
    },
    discountAmount: { 
      type: DataTypes.FLOAT, 
      defaultValue: 0 
    },
    totalAmount: { 
      type: DataTypes.FLOAT, 
      allowNull: false 
    },
    
    // Address Information
    shippingAddress: { 
      type: DataTypes.JSON 
    },
    billingAddress: { 
      type: DataTypes.JSON 
    },
    
    // Order Details
    orderNotes: { 
      type: DataTypes.TEXT 
    },
    deliveryDate: { 
      type: DataTypes.DATE 
    },
    deliveryTime: { 
      type: DataTypes.STRING 
    },
    
    // Payment Information
    paymentStatus: { 
      type: DataTypes.STRING, 
      defaultValue: 'pending' 
    },
    paymentMethod: { 
      type: DataTypes.STRING 
    },
    paymentIntentId: { 
      type: DataTypes.STRING 
    },
    transactionId: { 
      type: DataTypes.STRING 
    },
    paymentData: { 
      type: DataTypes.JSON 
    }
  }, {
    timestamps: true
  });

  Order.associate = function(models) {
    Order.belongsTo(models.User, { foreignKey: 'userId' });
    Order.hasOne(models.Payment, { foreignKey: 'orderId' });
  };

  return Order;
};
