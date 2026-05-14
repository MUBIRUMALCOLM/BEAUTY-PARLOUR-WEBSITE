# LUMIÈRE Admin Panel - Complete User Guide

## Overview
The LUMIÈRE Admin Panel is a fully functional management system that allows you to manage all aspects of the beauty salon business, including orders, products, employees, and delivery contracts.

## Features

### 1. **Dashboard**
- **Quick Statistics**: View total orders, products, employees, and delivery partners at a glance
- **Recent Orders**: Monitor the 5 most recent customer orders
- **Real-time Updates**: All statistics update automatically when data is modified

### 2. **Orders Management**
**Features:**
- View all customer orders with complete details
- Create new manual orders
- Edit existing orders
- Delete orders (with confirmation)
- Filter orders by status (Pending, Processing, Shipped, Delivered, Cancelled)
- Search functionality across all orders

**How Customer Orders Appear:**
- When customers place orders through the booking system on the main website, they can be manually added to the admin panel
- Each order includes: Order ID, Customer name, Phone, Product, Quantity, Amount, Status, and Delivery Address

**Status Tracking:**
- **Pending**: Order received, awaiting processing
- **Processing**: Order being prepared
- **Shipped**: Order sent to delivery partner
- **Delivered**: Order successfully delivered to customer
- **Cancelled**: Order cancelled by customer or admin

### 3. **Product Management**
**Features:**
- Add new products to inventory
- Edit product details
- Delete products
- Filter products by category
- Track stock levels

**Product Details:**
- Product Name
- Category (Hair, Skin, Makeup, Nails, Spa, Wigs)
- Price (in UGX)
- Stock Quantity
- Description

**Stock Status:**
- **In Stock**: More than 10 units available
- **Low Stock**: 10 units or fewer

### 4. **Employee Management**
**Features:**
- Add new employee records
- Edit employee information
- Delete employee records
- Track employee specializations
- Manage employee status (Active/Inactive)

**Employee Details:**
- Full Name
- Email Address
- Phone Number
- Role (Hair Stylist, Makeup Artist, Therapist, Nail Technician, Manager)
- Specialization (e.g., Bridal Makeup, Hair Braiding)
- Status

### 5. **Delivery Contracts Management**
**Features:**
- Manage contracts with delivery companies
- Track contract dates and service areas
- Monitor contract status
- Store delivery company contact information

**Contract Details:**
- Company Name
- Contact Person
- Email & Phone
- Service Area (coverage area)
- Delivery Rate (UGX per km)
- Contract Start & End Dates
- Status (Active, Pending, Expired)

### 6. **System Settings**
**Features:**
- Configure business information
- Set default currency
- Export all data as JSON
- Store business contact details

## How to Use

### Adding an Order
1. Navigate to "Orders" section
2. Click "+ New Order"
3. Fill in customer details:
   - Customer Name
   - Customer Phone
   - Select Product
   - Quantity
   - Order Status
   - Delivery Address
4. Click "Save Order"
5. Order appears in the orders table

### Adding a Product
1. Navigate to "Products" section
2. Click "+ Add Product"
3. Enter product details:
   - Product Name
   - Category
   - Price
   - Stock Quantity
   - Description
4. Click "Save Product"

### Adding an Employee
1. Navigate to "Employees" section
2. Click "+ Add Employee"
3. Enter employee details:
   - Full Name
   - Email
   - Phone
   - Role
   - Specialization
   - Status
4. Click "Save Employee"

### Adding a Delivery Contract
1. Navigate to "Delivery Contracts" section
2. Click "+ New Contract"
3. Enter contract details:
   - Company Name
   - Contact Person
   - Email & Phone
   - Service Area
   - Delivery Rate
   - Contract Dates
   - Status
4. Click "Save Contract"

### Filtering Data
- Use filter dropdowns to narrow down results by status or category
- Use the search box to search across all fields

### Editing Records
1. Click the "Edit" button on any record
2. Modal opens with current data
3. Make changes
4. Click "Save" to update

### Deleting Records
1. Click the "Delete" button
2. Confirm the deletion when prompted
3. Record is permanently removed

### Exporting Data
1. Go to Settings section
2. Click "Export All Data"
3. JSON file downloads with all admin data (orders, products, employees, contracts)
4. File is named: `lumiere_admin_data_[DATE].json`

## Data Storage

**All data is stored locally in your browser** using the browser's LocalStorage feature. This means:

✅ **Advantages:**
- Data persists even after closing the browser
- No internet required once the admin panel loads
- Fast access to data
- Privacy - data stays on your computer

⚠️ **Important Notes:**
- Data is specific to each computer/browser
- Clearing browser cache/cookies will erase all data
- Regular backups via "Export Data" are recommended
- For multi-device access, consider cloud backup options

## Best Practices

### Regular Backups
1. Export data regularly (at least weekly)
2. Save export files in a secure location
3. Label files with dates

### Inventory Management
1. Monitor stock levels regularly
2. Update products when stock changes
3. Set low stock alerts (when quantity ≤ 10)

### Order Processing
1. Confirm order details before processing
2. Update status as orders progress
3. Maintain accurate delivery addresses
4. Keep customer contact information current

### Employee Records
1. Keep specializations current
2. Update status when employees take leave
3. Maintain accurate contact information
4. Document training/certifications

### Delivery Contracts
1. Monitor contract expiration dates
2. Renew contracts before expiration
3. Track delivery performance
4. Maintain backup delivery partners

## Troubleshooting

**Q: My data disappeared!**
A: This usually happens if browser cache/cookies are cleared. To prevent this:
- Export data regularly
- Disable automatic cache clearing in browser settings
- Use incognito/private mode less frequently on admin tasks

**Q: Can I access the admin panel from another computer?**
A: Not automatically. To do this:
- Export data from first computer
- Use "Export All Data" to get JSON file
- You could manually import on another computer (requires importing feature development)

**Q: How do I integrate customer orders from the booking form?**
A: Currently, orders must be manually added to the admin panel. To automate this, you would need:
- Backend server integration
- Database connection
- Automated form submission to admin panel

**Q: Can multiple users access the admin panel?**
A: Currently, there's one shared admin panel per browser. For multi-user access:
- Set up a server/database backend
- Implement user authentication
- Add role-based permissions

## Security Recommendations

1. **Secure Access**: Keep `admin-website/admin.html` in a password-protected folder
2. **Regular Backups**: Export data weekly
3. **Data Validation**: Always verify entered data
4. **Audit Trail**: Keep backup exports to track changes over time

## Future Enhancements

Consider implementing:
- User authentication system
- Multi-device synchronization
- Cloud backup integration
- Automated order forms from website
- Email notifications for order updates
- PDF invoice generation
- Revenue reporting and analytics
- Employee performance metrics

## Support

For issues or feature requests:
1. Check this guide first
2. Export your data as backup
3. Document the issue with steps to reproduce
4. Contact your development team

---

**Last Updated:** May 13, 2026
**Admin Panel Version:** 1.0
**Browser Compatibility:** All modern browsers (Chrome, Firefox, Safari, Edge)
