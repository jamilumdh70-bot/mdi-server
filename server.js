const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// Lambar Mai Mallakar App din MDI (Admin / Developer)
const ADMIN_PHONE_NUMBER = '+221709215496';

// Hadawa da Database
const MONGO_URI = process.env.MONGO_URI || "mongodb+srv://admin:password@cluster.mongodb.net/mdi_db?retryWrites=true&w=majority";

mongoose.connect(MONGO_URI)
  .then(() => console.log("An hada da Database na MDI nasara!"))
  .catch(err => console.log("Kuskure wajen hadawa da Database:", err));

const userSchema = new mongoose.Schema({
  phoneNumber: { type: String, required: true, unique: true },
  countryCode: { type: String, required: true },
  role: { type: String, default: 'user' },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Kasashe 5 da aka amince da su
const ALLOWED_COUNTRY_CODES = ['+227', '+234', '+221', '+223', '+226'];

app.post('/api/register', async (req, res) => {
  const { phoneNumber } = req.body;

  if (!phoneNumber) {
    return res.status(400).json({ success: false, message: "Da fatan za a sanya lambar waya." });
  }

  const isValidCountry = ALLOWED_COUNTRY_CODES.some(code => phoneNumber.startsWith(code));

  if (!isValidCountry) {
    return res.status(403).json({
      success: false,
      message: "Yi hakuri! Manhajar MDI tana aiki ne kawai a Niger, Nigeria, Senegal, Mali, da Burkina Faso."
    });
  }

  try {
    let user = await User.findOne({ phoneNumber });
    const isAdmin = (phoneNumber === ADMIN_PHONE_NUMBER);

    if (!user) {
      user = new User({
        phoneNumber,
        countryCode: phoneNumber.substring(0, 4),
        role: isAdmin ? 'admin' : 'user'
      });
      await user.save();
    }

    return res.status(200).json({
      success: true,
      message: isAdmin 
        ? "Barka da zuwa, Mai Mallakar MDI (+221709215496)! An gane lambarka ta musamman." 
        : "An yi nasarar tabbatar da lambar wayar ku a MDI!",
      userId: user._id,
      role: user.role
    });

  } catch (error) {
    return res.status(500).json({ success: false, message: "Matsala ta fannin uwar garke." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Uwar garken MDI tana aiki a Port ${PORT}`);
});
