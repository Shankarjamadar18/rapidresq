import { Schema, model } from "mongoose";
import { IUser, UserRole } from "./user.types";
import { hashPassword } from "../../utils/password";

const userSchema = new Schema<IUser>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    role: {
      type: String,
      enum: Object.values(UserRole),
      default: UserRole.CITIZEN,
      required: true,
    },

    responderApplicationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: undefined,
    },

    responderApplication: {
      organization: { type: String, trim: true },
      experienceYears: { type: Number, min: 0, max: 60 },
      qualifications: { type: String, trim: true },
      serviceArea: { type: String, trim: true },
      motivation: { type: String, trim: true },
      submittedAt: Date,
      reviewedAt: Date,
      reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
      rejectionReason: { type: String, trim: true },
    },

    profileImage: {
      type: String,
      default: "",
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    availability: {
      type: String,
      enum: ["available", "busy", "offline"],
      default: "offline",
    },

    // ✅ NEW
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },

      coordinates: {
        type: [Number],
        default: [0, 0],
      },
    },
  },
  {
    timestamps: true,
  }
);

// ✅ NEW
userSchema.index({
  location: "2dsphere",
});

userSchema.pre("save", async function (this: IUser, next) {
  if (!this.isModified("password")) {
    return next();
  }

  this.password = await hashPassword(this.password);

  next();
});

export const User = model<IUser>("User", userSchema);
