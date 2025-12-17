import mongoose from 'mongoose';
import dotenv from 'dotenv';
import InterviewTemplate from './models/InterviewTemplate.js';
import User from './models/User.js';
import Profile from './models/Profile.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/interviewrep';

const templates = [
  {
    title: 'Backend Engineer Interview',
    description: 'Comprehensive backend engineering interview covering system design, databases, APIs, and scalability. Perfect for preparing for senior backend roles.',
    category: 'tech',
    difficulty: 'advanced',
    questions: [
      { question: 'Explain how you would design a scalable REST API for a high-traffic e-commerce platform' },
      { question: 'Describe your approach to database optimization and indexing strategies' },
      { question: 'How do you handle microservices communication and ensure data consistency?' },
      { question: 'Explain caching strategies and when to use Redis vs Memcached' },
      { question: 'Describe how you would implement authentication and authorization in a distributed system' },
    ],
    isActive: true,
  },
  {
    title: 'Frontend Developer Interview',
    description: 'Modern frontend development interview focusing on React, state management, performance, and user experience.',
    category: 'tech',
    difficulty: 'intermediate',
    questions: [
      { question: 'Explain the difference between useState and useReducer in React' },
      { question: 'How do you optimize React application performance?' },
      { question: 'Describe your approach to responsive web design' },
      { question: 'What is your experience with state management libraries like Redux or Zustand?' },
      { question: 'How do you ensure accessibility in web applications?' },
    ],
    isActive: true,
  },
  {
    title: 'Product Manager Interview',
    description: 'Product management interview covering strategy, prioritization, stakeholder management, and product lifecycle.',
    category: 'business',
    difficulty: 'intermediate',
    questions: [
      { question: 'How do you prioritize features when you have limited resources?' },
      { question: 'Describe a time when you had to make a difficult product decision' },
      { question: 'How do you measure product success and define KPIs?' },
      { question: 'Explain your approach to gathering and incorporating user feedback' },
      { question: 'How do you handle conflicts between different stakeholders?' },
    ],
    isActive: true,
  },
  {
    title: 'IELTS Speaking Practice',
    description: 'IELTS speaking test preparation covering personal topics, abstract thinking, and fluency development.',
    category: 'language',
    difficulty: 'intermediate',
    questions: [
      { question: 'Tell me about your hometown and what makes it special' },
      { question: 'Do you prefer working alone or in a team? Why?' },
      { question: 'Describe a memorable journey you have taken' },
      { question: 'What are the advantages and disadvantages of modern technology?' },
      { question: 'How do you think education will change in the future?' },
    ],
    isActive: true,
  },
  {
    title: 'Entry Level Developer',
    description: 'Beginner-friendly interview for entry-level software development positions covering fundamentals and problem-solving.',
    category: 'tech',
    difficulty: 'beginner',
    questions: [
      { question: 'What programming languages are you familiar with?' },
      { question: 'Explain what version control is and why it is important' },
      { question: 'Describe the difference between frontend and backend development' },
      { question: 'How do you approach debugging when your code is not working?' },
      { question: 'Tell me about a project you built and what you learned from it' },
    ],
    isActive: true,
  },
  {
    title: 'Business Analyst Role',
    description: 'Business analyst interview focusing on requirements gathering, data analysis, and stakeholder communication.',
    category: 'business',
    difficulty: 'intermediate',
    questions: [
      { question: 'How do you gather and document business requirements?' },
      { question: 'Describe your experience with data analysis tools and methodologies' },
      { question: 'How do you handle changing requirements during a project?' },
      { question: 'Explain how you would analyze a business process for improvement' },
      { question: 'How do you ensure effective communication between technical and business teams?' },
    ],
    isActive: true,
  },
  {
    title: 'English Fluency Practice',
    description: 'Basic English conversation practice for improving speaking confidence and fluency.',
    category: 'language',
    difficulty: 'beginner',
    questions: [
      { question: 'Tell me about yourself and your interests' },
      { question: 'What do you like to do in your free time?' },
      { question: 'Describe your typical day' },
      { question: 'What are your future goals and plans?' },
      { question: 'Tell me about your favorite book or movie' },
    ],
    isActive: true,
  },
  {
    title: 'Senior Software Architect',
    description: 'Advanced technical interview for software architecture positions covering system design, scalability, and technical leadership.',
    category: 'tech',
    difficulty: 'advanced',
    questions: [
      { question: 'Design a real-time notification system that can handle millions of users' },
      { question: 'How would you architect a multi-tenant SaaS application?' },
      { question: 'Explain your approach to ensuring high availability and disaster recovery' },
      { question: 'Describe how you make architectural decisions and get buy-in from the team' },
      { question: 'How do you balance technical debt with feature development?' },
    ],
    isActive: true,
  },
];

// Admin credentials from environment variables
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@interviewrep.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@2024!Secure';
const ADMIN_NAME = process.env.ADMIN_NAME || 'System Administrator';
const ADMIN_CREDITS = parseInt(process.env.ADMIN_CREDITS || '999999', 10);

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Create admin user if it doesn't exist
    let adminUser = await User.findOne({ email: ADMIN_EMAIL });
    
    if (!adminUser) {
      // Validate password strength if provided via env
      if (process.env.ADMIN_PASSWORD && ADMIN_PASSWORD.length < 8) {
        console.warn('Warning: Admin password should be at least 8 characters long');
      }

      adminUser = new User({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD, // Will be hashed by pre-save hook
        isVerified: true, // Auto-verify admin accounts
      });
      await adminUser.save();
      console.log(`Created admin user: ${ADMIN_EMAIL}`);

      // Create admin profile
      const adminProfile = new Profile({
        userId: adminUser._id,
        email: ADMIN_EMAIL,
        fullName: ADMIN_NAME,
        role: 'admin',
        credits: ADMIN_CREDITS,
        subscriptionPlan: 'enterprise',
      });
      await adminProfile.save();
      
      adminUser.profile = adminProfile._id;
      await adminUser.save();
      console.log('Created admin profile');
      
      // Display credentials (only in development)
      if (process.env.NODE_ENV !== 'production') {
        console.log('\n====================================');
        console.log('ADMIN CREDENTIALS:');
        console.log(`Email: ${ADMIN_EMAIL}`);
        console.log(`Password: ${ADMIN_PASSWORD}`);
        console.log('====================================\n');
      }
    } else {
      console.log(`Admin user already exists: ${ADMIN_EMAIL}`);
      
      // Always update password if it doesn't match (whether from env or default)
      const isMatch = await adminUser.comparePassword(ADMIN_PASSWORD);
      if (!isMatch) {
        adminUser.password = ADMIN_PASSWORD;
        await adminUser.save();
        console.log('Updated admin password');
        if (process.env.NODE_ENV !== 'production') {
          console.log(`New password: ${ADMIN_PASSWORD}`);
        }
      } else {
        console.log('Admin password is already up to date');
      }
      
      // Ensure admin profile has admin role and correct details
      const adminProfile = await Profile.findOne({ userId: adminUser._id });
      if (adminProfile) {
        let updated = false;
        if (adminProfile.role !== 'admin') {
          adminProfile.role = 'admin';
          updated = true;
        }
        if (ADMIN_NAME && adminProfile.fullName !== ADMIN_NAME) {
          adminProfile.fullName = ADMIN_NAME;
          updated = true;
        }
        if (adminProfile.credits !== ADMIN_CREDITS) {
          adminProfile.credits = ADMIN_CREDITS;
          updated = true;
        }
        if (updated) {
          await adminProfile.save();
          console.log('Updated admin profile');
        }
      } else {
        // Create profile if it doesn't exist
        const newAdminProfile = new Profile({
          userId: adminUser._id,
          email: ADMIN_EMAIL,
          fullName: ADMIN_NAME,
          role: 'admin',
          credits: ADMIN_CREDITS,
          subscriptionPlan: 'enterprise',
        });
        await newAdminProfile.save();
        adminUser.profile = newAdminProfile._id;
        await adminUser.save();
        console.log('Created missing admin profile');
      }
    }

    // Clear existing templates
    await InterviewTemplate.deleteMany({});
    console.log('Cleared existing templates');

    // Insert templates
    await InterviewTemplate.insertMany(templates);
    console.log(`Seeded ${templates.length} interview templates`);

    await mongoose.connection.close();
    console.log('Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();

