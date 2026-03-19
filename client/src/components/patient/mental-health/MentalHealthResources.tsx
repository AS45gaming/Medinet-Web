import { useState } from "react"
import { Card, CardContent } from "../../../ui/card"
import { Button } from "../../../ui/button"
import { Input } from "../../../ui/input"
import { Badge } from "../../../ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../ui/select"
import { BookOpen, Search, Play, Download, Clock, Star, Filter, Video, FileText, Headphones, Heart, X } from "lucide-react"

interface Resource {
  id: string
  title: string
  description: string
  type: "article" | "video" | "audio" | "exercise"
  category: string
  duration: string
  rating: number
  difficulty: "beginner" | "intermediate" | "advanced"
  tags: string[]
  thumbnail: string
}

const mockResources: Resource[] = [
  {
    id: "1",
    title: "Understanding Anxiety: A Comprehensive Guide",
    description: "Learn about the different types of anxiety disorders and effective coping strategies.",
    type: "article",
    category: "Anxiety",
    duration: "10 min read",
    rating: 4.8,
    difficulty: "beginner",
    tags: ["anxiety", "coping", "education"],
    thumbnail: "/placeholder.svg?height=200&width=300",
  },
  {
    id: "2",
    title: "5-Minute Breathing Exercise for Stress Relief",
    description: "A guided breathing exercise to help reduce stress and promote relaxation.",
    type: "audio",
    category: "Stress Management",
    duration: "5 min",
    rating: 4.9,
    difficulty: "beginner",
    tags: ["breathing", "relaxation", "stress"],
    thumbnail: "/placeholder.svg?height=200&width=300",
  },
  {
    id: "3",
    title: "Cognitive Behavioral Therapy Techniques",
    description: "Learn practical CBT techniques you can use in daily life to manage negative thoughts.",
    type: "video",
    category: "CBT",
    duration: "15 min",
    rating: 4.7,
    difficulty: "intermediate",
    tags: ["CBT", "therapy", "techniques"],
    thumbnail: "/placeholder.svg?height=200&width=300",
  },
  {
    id: "4",
    title: "Progressive Muscle Relaxation",
    description: "A step-by-step guide to progressive muscle relaxation for better sleep and stress relief.",
    type: "exercise",
    category: "Relaxation",
    duration: "20 min",
    rating: 4.6,
    difficulty: "beginner",
    tags: ["relaxation", "sleep", "muscle tension"],
    thumbnail: "/placeholder.svg?height=200&width=300",
  },
  {
    id: "5",
    title: "Mindfulness Meditation for Beginners",
    description: "Introduction to mindfulness meditation with practical exercises and tips.",
    type: "video",
    category: "Mindfulness",
    duration: "12 min",
    rating: 4.8,
    difficulty: "beginner",
    tags: ["mindfulness", "meditation", "awareness"],
    thumbnail: "/placeholder.svg?height=200&width=300",
  },
  {
    id: "6",
    title: "Dealing with Depression: Self-Help Strategies",
    description: "Evidence-based self-help strategies for managing depression symptoms.",
    type: "article",
    category: "Depression",
    duration: "8 min read",
    rating: 4.5,
    difficulty: "intermediate",
    tags: ["depression", "self-help", "strategies"],
    thumbnail: "/placeholder.svg?height=200&width=300",
  },
]

// Popup Modal Component
function ResourceModal({ resource, isOpen, onClose }: { resource: Resource | null; isOpen: boolean; onClose: () => void }) {
  if (!isOpen || !resource) return null

  const getTypeIcon = (type: Resource["type"]) => {
    switch (type) {
      case "article":
        return <FileText className="h-5 w-5" />
      case "video":
        return <Video className="h-5 w-5" />
      case "audio":
        return <Headphones className="h-5 w-5" />
      case "exercise":
        return <Heart className="h-5 w-5" />
    }
  }

  const getDifficultyColor = (difficulty: Resource["difficulty"]) => {
    switch (difficulty) {
      case "beginner":
        return "bg-green-100 text-green-800"
      case "intermediate":
        return "bg-yellow-100 text-yellow-800"
      case "advanced":
        return "bg-red-100 text-red-800"
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold text-gray-900">{resource.title}</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="p-6 space-y-4">
          <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
            <img
              src={resource.thumbnail || "/placeholder.svg"}
              alt={resource.title}
              className="w-full h-full object-cover"
            />
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className={getDifficultyColor(resource.difficulty)}>
              {resource.difficulty}
            </Badge>
            <Badge variant="secondary" className="flex items-center gap-1">
              {getTypeIcon(resource.type)}
              <span className="capitalize">{resource.type}</span>
            </Badge>
            <Badge variant="secondary" className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {resource.duration}
            </Badge>
            <Badge variant="secondary" className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              {resource.rating}
            </Badge>
          </div>
          
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
            <p className="text-gray-700">{resource.description}</p>
          </div>
          
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Category</h3>
            <p className="text-gray-700">{resource.category}</p>
          </div>
          
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Tags</h3>
            <div className="flex flex-wrap gap-1">
              {resource.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-sm">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
          
          <div className="pt-4 flex gap-3">
            <Button className="flex-1">
              {resource.type === "video" && <Play className="h-4 w-4 mr-2" />}
              {resource.type === "audio" && <Play className="h-4 w-4 mr-2" />}
              {resource.type === "article" && <FileText className="h-4 w-4 mr-2" />}
              {resource.type === "exercise" && <Heart className="h-4 w-4 mr-2" />}
              {resource.type === "video" || resource.type === "audio" ? "Start Now" : "Begin"}
            </Button>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Resources() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedType, setSelectedType] = useState("all")
  const [selectedDifficulty, setSelectedDifficulty] = useState("all")
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const categories = ["Anxiety", "Depression", "Stress Management", "CBT", "Mindfulness", "Relaxation"]
  const types = ["article", "video", "audio", "exercise"]

  const filteredResources = mockResources.filter((resource) => {
    const matchesSearch =
      resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesCategory = selectedCategory === "all" || resource.category === selectedCategory
    const matchesType = selectedType === "all" || resource.type === selectedType
    const matchesDifficulty = selectedDifficulty === "all" || resource.difficulty === selectedDifficulty

    return matchesSearch && matchesCategory && matchesType && matchesDifficulty
  })

  const getTypeIcon = (type: Resource["type"]) => {
    switch (type) {
      case "article":
        return <FileText className="h-4 w-4" />
      case "video":
        return <Video className="h-4 w-4" />
      case "audio":
        return <Headphones className="h-4 w-4" />
      case "exercise":
        return <Heart className="h-4 w-4" />
    }
  }

  const getDifficultyColor = (difficulty: Resource["difficulty"]) => {
    switch (difficulty) {
      case "beginner":
        return "bg-green-100 text-green-800"
      case "intermediate":
        return "bg-yellow-100 text-yellow-800"
      case "advanced":
        return "bg-red-100 text-red-800"
    }
  }

  const handleStartClick = (resource: Resource) => {
    setSelectedResource(resource)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setSelectedResource(null)
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <BookOpen className="h-8 w-8 text-blue-600" />
          Mental Health Resources
        </h1>
        <p className="text-gray-600">
          Discover articles, videos, exercises, and tools to support your mental health journey
        </p>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search resources..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger>
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {types.map((type) => (
                    <SelectItem key={type} value={type} className="capitalize">
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                <SelectTrigger>
                  <SelectValue placeholder="Difficulty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("")
                  setSelectedCategory("all")
                  setSelectedType("all")
                  setSelectedDifficulty("all")
                }}
              >
                <Filter className="h-4 w-4 mr-2" />
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList>
          <TabsTrigger value="all">All Resources</TabsTrigger>
          <TabsTrigger value="articles">Articles</TabsTrigger>
          <TabsTrigger value="videos">Videos</TabsTrigger>
          <TabsTrigger value="audio">Audio</TabsTrigger>
          <TabsTrigger value="exercises">Exercises</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.map((resource) => (
              <Card key={resource.id} className="hover:shadow-lg transition-shadow">
                <div className="aspect-video bg-gray-100 rounded-t-lg overflow-hidden">
                  <img
                    src={resource.thumbnail || "/placeholder.svg"}
                    alt={resource.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <Badge variant="outline" className={getDifficultyColor(resource.difficulty)}>
                        {resource.difficulty}
                      </Badge>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-medium">{resource.rating}</span>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900 line-clamp-2">{resource.title}</h3>
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">{resource.description}</p>
                    </div>

                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        {getTypeIcon(resource.type)}
                        <span className="capitalize">{resource.type}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {resource.duration}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {resource.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button size="sm" className="flex-1" onClick={() => handleStartClick(resource)}>
                        {resource.type === "video" && <Play className="h-4 w-4 mr-1" />}
                        {resource.type === "audio" && <Play className="h-4 w-4 mr-1" />}
                        {resource.type === "article" && <FileText className="h-4 w-4 mr-1" />}
                        {resource.type === "exercise" && <Heart className="h-4 w-4 mr-1" />}
                        {resource.type === "video" || resource.type === "audio" ? "Play" : "Read"}
                      </Button>
                      <Button size="sm" variant="outline">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Individual type tabs would filter the resources accordingly */}
        <TabsContent value="articles">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources
              .filter((r) => r.type === "article")
              .map((resource) => (
                <Card key={resource.id} className="hover:shadow-lg transition-shadow">
                  <div className="aspect-video bg-gray-100 rounded-t-lg overflow-hidden">
                    <img
                      src={resource.thumbnail || "/placeholder.svg"}
                      alt={resource.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <Badge variant="outline" className={getDifficultyColor(resource.difficulty)}>
                          {resource.difficulty}
                        </Badge>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-medium">{resource.rating}</span>
                        </div>
                      </div>

                      <div>
                        <h3 className="font-semibold text-gray-900 line-clamp-2">{resource.title}</h3>
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">{resource.description}</p>
                      </div>

                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          {getTypeIcon(resource.type)}
                          <span className="capitalize">{resource.type}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {resource.duration}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {resource.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>

                      <div className="flex gap-2 pt-2">
                        <Button size="sm" className="flex-1" onClick={() => handleStartClick(resource)}>
                          <FileText className="h-4 w-4 mr-1" />
                          Read
                        </Button>
                        <Button size="sm" variant="outline">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </TabsContent>

        {/* Similar structure for other tabs */}
        <TabsContent value="videos">
          <div className="text-center py-8 text-gray-500">Video resources would be displayed here</div>
        </TabsContent>

        <TabsContent value="audio">
          <div className="text-center py-8 text-gray-500">Audio resources would be displayed here</div>
        </TabsContent>

        <TabsContent value="exercises">
          <div className="text-center py-8 text-gray-500">Exercise resources would be displayed here</div>
        </TabsContent>
      </Tabs>

      {/* Popup Modal */}
      <ResourceModal resource={selectedResource} isOpen={isModalOpen} onClose={closeModal} />
    </div>
  )
}