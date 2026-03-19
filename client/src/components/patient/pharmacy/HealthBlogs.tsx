import React, { useState } from 'react';
import { Layout } from '../pages/Layout';
import { Calendar, User, ArrowRight, Search, FileText, Heart, Tag } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../../../ui/card';
import { Button } from '../../../ui/button';

const HealthBlogs = () => {
  const [questionType, setQuestionType] = useState("information");

  const blogPosts = [
    {
      id: 1,
      title: "Understanding Heart Health: Prevention Tips for All Ages",
      excerpt: "Heart disease remains the leading cause of death globally. Learn simple steps you can take to keep your heart healthy.",
      author: "Dr. Sarah Johnson",
      date: "May 5, 2023",
      category: "Cardiology",
      image: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
      tags: ["Heart Health", "Prevention", "Lifestyle"]
    },
    {
      id: 2,
      title: "Mental Health in the Digital Age: Finding Balance",
      excerpt: "With increasing screen time and digital connections, learn strategies to maintain mental wellness in today's connected world.",
      author: "Dr. Michael Chen",
      date: "April 18, 2023",
      category: "Mental Health",
      image: "https://images.unsplash.com/photo-1542736667-069246bdbc6d?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
      tags: ["Mental Health", "Digital Wellness", "Self-care"]
    },
    {
      id: 3,
      title: "Nutrition Myths Debunked: What Science Actually Says",
      excerpt: "From superfoods to fad diets, we separate fact from fiction with evidence-based nutrition information.",
      author: "Dr. Emily Rodriguez",
      date: "March 30, 2023",
      category: "Nutrition",
      image: "https://images.unsplash.com/photo-1490818387583-1baba5e638af?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
      tags: ["Nutrition", "Diet", "Health Facts"]
    },
    {
      id: 4,
      title: "Childhood Vaccinations: What Parents Need to Know",
      excerpt: "A comprehensive guide to childhood vaccines, their safety, and importance for public health.",
      author: "Dr. James Wilson",
      date: "March 12, 2023",
      category: "Pediatrics",
      image: "https://images.unsplash.com/photo-1576765608866-5b51046452be?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
      tags: ["Vaccines", "Children's Health", "Preventive Care"]
    },
    {
      id: 5,
      title: "Sleep Quality: The Forgotten Pillar of Health",
      excerpt: "How sleep affects your physical and mental health, and practical tips for getting better rest.",
      author: "Dr. Lisa Park",
      date: "February 25, 2023",
      category: "Sleep Medicine",
      image: "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
      tags: ["Sleep", "Rest", "Health Tips"]
    },
    {
      id: 6,
      title: "Exercise at Any Age: Tailoring Fitness to Your Life Stage",
      excerpt: "From childhood to senior years, discover how to adapt physical activity for maximum benefits throughout life.",
      author: "Dr. Robert Brown",
      date: "February 8, 2023",
      category: "Sports Medicine",
      image: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
      tags: ["Exercise", "Fitness", "Aging"]
    }
  ];

  const categories = [
    "All Categories", "Cardiology", "Mental Health", "Nutrition",
    "Pediatrics", "Sleep Medicine", "Sports Medicine", "Dermatology"
  ];

  const popularTags = [
    "Health Tips", "Prevention", "Mental Health", "Nutrition",
    "Exercise", "Sleep", "Children's Health", "Heart Health"
  ];

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 md:py-24">
        {/* --- Blog Page Header --- */}
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-wellify-700 to-accent-600 bg-clip-text text-transparent mb-4">
            Health Blogs & Information
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Expert-written articles, health news, and medical information to keep you informed.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* --- MAIN CONTENT --- */}
          <div className="lg:w-2/3">
            
            {/* Search */}
            <div className="mb-8 relative">
              <input
                type="text"
                placeholder="Search articles..."
                className="w-full pl-4 pr-10 py-3 border border-gray-300 rounded-md focus:ring-wellify-500"
              />
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
            </div>

            {/* --- Featured Article --- */}
            <div className="mb-10 bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="relative h-96">
                <img
                  src="https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=1200&q=80"
                  alt="Featured article"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end">
                  <div className="p-6">
                    <span className="bg-accent-600 text-white px-3 py-1 rounded-full text-sm mb-3 inline-block">
                      Featured
                    </span>
                    <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
                      The Future of Telehealth: How Technology is Transforming Healthcare Access
                    </h2>

                    <div className="flex items-center text-white/80 text-sm">
                      <User className="h-4 w-4 mr-1" />
                      <span className="mr-4">Dr. Jennifer Adams</span>
                      <Calendar className="h-4 w-4 mr-1" />
                      <span>May 9, 2023</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <p className="text-gray-700 mb-4">
                  Telehealth has seen unprecedented growth since 2020...
                </p>
                <Button className="bg-gradient-to-r from-wellify-600 to-accent-600">
                  Read Full Article
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* --- Blog Grid --- */}
            <div className="grid md:grid-cols-2 gap-8">
              {blogPosts.map((post) => (
                <Card key={post.id} className="overflow-hidden hover:shadow-lg transition">
                  <div className="h-48 overflow-hidden">
                    <img
                      src={post.image}
                      alt={post.title}
                      className="w-full h-full object-cover hover:scale-105 transition"
                    />
                  </div>

                  <CardHeader>
                    <span className="bg-wellify-100 text-wellify-700 px-2 py-0.5 rounded-full text-xs">
                      {post.category}
                    </span>

                    <CardTitle className="text-xl mt-2 hover:text-wellify-600">
                      {post.title}
                    </CardTitle>

                    <CardDescription className="flex items-center text-sm mt-2">
                      <User className="h-3 w-3 mr-1" />
                      {post.author}
                      <Calendar className="h-3 w-3 mx-2" />
                      {post.date}
                    </CardDescription>
                  </CardHeader>

                  <CardContent>
                    <p className="text-gray-600">{post.excerpt}</p>
                  </CardContent>

                  <CardFooter className="flex justify-between items-center">
                    <div className="flex gap-1 flex-wrap">
                      {post.tags.slice(0, 2).map((tag) => (
                        <span key={tag} className="text-xs text-gray-500">
                          #{tag.replace(/\s+/g, '')}
                        </span>
                      ))}
                    </div>

                    <Button variant="ghost" className="text-wellify-600">
                      Read More <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-8 flex justify-center">
              <Button variant="outline" className="border-wellify-600 text-wellify-600 mr-4">
                Previous
              </Button>

              <Button className="bg-gradient-to-r from-wellify-600 to-accent-600">
                View More Articles <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* SIDEBAR */}
          <div className="lg:w-1/3 space-y-8">

            {/* Categories */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="h-5 w-5 mr-2 text-wellify-600" />
                  Categories
                </CardTitle>
              </CardHeader>

              <CardContent className="py-0">
                <ul className="space-y-1">
                  {categories.map((cat) => (
                    <li key={cat}>
                      <Button variant="ghost" className="w-full justify-start hover:text-wellify-600">
                        {cat}
                      </Button>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Popular Tags */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Tag className="h-5 w-5 mr-2 text-wellify-600" />
                  Popular Tags
                </CardTitle>
              </CardHeader>

              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {popularTags.map((tag) => (
                    <span
                      key={tag}
                      className="bg-wellify-50 text-wellify-700 px-3 py-1 rounded-full text-sm hover:bg-wellify-100 cursor-pointer"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Newsletter */}
            <Card className="bg-gradient-to-br from-accent-500 to-accent-600 text-white">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Heart className="h-5 w-5 mr-2" />
                  Health Newsletter
                </CardTitle>

                <CardDescription className="text-white/80">
                  Stay updated with the latest health tips
                </CardDescription>
              </CardHeader>

              <CardContent>
                <form className="space-y-4">
                  <input
                    type="email"
                    placeholder="Your email address"
                    className="w-full px-3 py-2 rounded-md text-gray-800"
                  />
                  <Button className="w-full bg-white text-accent-600">
                    Subscribe Now
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* ⭐⭐⭐ ASK A QUESTION SECTION ⭐⭐⭐ */}
      <section
        className="py-16 bg-gradient-to-r from-blue-200 to-blue-400 text-gray-900"
        aria-label="Ask a Health Question Form"
      >
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-3xl font-bold mb-6 text-center">
            Ask a Health Question
          </h2>

          <p className="text-lg mb-8 text-center opacity-90">
            Get expert medical advice while maintaining complete privacy
          </p>

          <form
            className="bg-white/10 backdrop-blur-sm rounded-lg p-6 md:p-8"
            method="POST"
            action="/submit-question"
          >
            {/* QUESTION */}
            <div className="mb-6">
              <label htmlFor="question" className="block text-lg font-medium mb-2">
                What is your question?
              </label>

              <textarea
                id="question"
                name="question"
                className="w-full px-4 py-3 rounded-lg text-gray-800"
                rows={4}
                placeholder="e.g. I am 25 year old male and have backache for last 2 months..."
                required
              ></textarea>

              <div id="question-quality" className="text-sm text-white/70 mt-1">
                Question Quality: Low
              </div>
            </div>

            {/* RADIO OPTIONS */}
            <fieldset className="mb-6">
              <legend className="block text-lg font-medium mb-3">I am looking for</legend>

              <div className="flex items-center space-x-6">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="questionType"
                    value="information"
                    className="h-5 w-5 text-blue-500"
                    checked={questionType === "information"}
                    onChange={() => setQuestionType("information")}
                  />
                  <span className="ml-2">Just information</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="radio"
                    name="questionType"
                    value="treatment"
                    className="h-5 w-5 text-blue-500"
                    checked={questionType === "treatment"}
                    onChange={() => setQuestionType("treatment")}
                  />
                  <span className="ml-2">Treatment details</span>
                </label>
              </div>
            </fieldset>

            {/* CONTACT INFO */}
            <div className="mb-6">
              <label htmlFor="email" className="block text-lg font-medium mb-2">
                Where should we send secure notifications?
              </label>

              <div className="space-y-4">
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="w-full px-4 py-3 rounded-lg text-gray-800"
                  placeholder="Your email address"
                  required
                />

                <div className="flex">
                  <select
                    name="phoneCountryCode"
                    className="px-4 py-3 rounded-l-lg text-gray-800 border-r bg-gray-100"
                    defaultValue="+91"
                  >
                    <option value="+91">+91</option>
                    <option value="+1">+1</option>
                    <option value="+44">+44</option>
                  </select>

                  <input
                    type="tel"
                    name="phoneNumber"
                    className="flex-1 px-4 py-3 rounded-r-lg text-gray-800"
                    placeholder="Your mobile number"
                    pattern="[0-9]{10,15}"
                  />
                </div>
              </div>
            </div>

            {/* SUBMIT */}
            <button
              type="submit"
              className="w-full bg-white text-blue-600 hover:bg-gray-100 font-bold py-3 px-6 rounded-lg text-lg"
            >
              Ask FREE Question Securely
            </button>

            <p className="text-sm text-white/80 mt-4 text-center">
              Complete privacy and anonymity guaranteed • Quick responses
            </p>
          </form>
        </div>
      </section>

    </Layout>
  );
};

export default HealthBlogs;
