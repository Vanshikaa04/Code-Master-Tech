import mongoose  from "mongoose";

const certiSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      // required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    phone:{
      type:String,
      required: true,
      match: /^[0-9]{10}$/,
    },
 
  city:{
    type:String,
    default:"Idar"
    },
    
    status: {
      type: String,
      default: "pending",
    },

    seminar: {
      type: [String],
      required: true,
    },

    year: {
      type: Number,
    },

    enrollmentNumber: {
      type: String,
      trim: true,
      uppercase: true,
    },

    certificateUrl: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
    minimize: false,
  }
);

certiSchema.index({ year: 1, enrollmentNumber: 1 });

const certiModel =
  mongoose.models.Certificate || mongoose.model("Certificate", certiSchema);
export default certiModel;