
import React, { useState } from 'react';
// import { Layout } from '../../components/patient/pages/Layout';
import { 
  Calendar, User, Clock, Search, CheckCircle, FileText, 
  Users, Clipboard, MessageSquare, Bell, Settings, BarChart, FileUp
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "../../ui/avatar";
import { Badge } from "../../ui/badge";

const DoctorPortal = () => {
  // State for selected patient in reports view
  const [selectedPatient, setSelectedPatient] = useState<string | null>(null);
  
  // Sample data for patients and reports
  const todayAppointments = [
    { id: 1, name: "John Smith", time: "10:00 AM", type: "New Patient", status: "Checked In", image: "/placeholder.svg" },
    { id: 2, name: "Emily Johnson", time: "11:30 AM", type: "Follow-up", status: "Scheduled", image: "/placeholder.svg" },
    { id: 3, name: "Robert Williams", time: "1:00 PM", type: "Consultation", status: "Scheduled", image: "/placeholder.svg" },
    { id: 4, name: "Sarah Garcia", time: "2:30 PM", type: "Test Results", status: "Scheduled", image: "/placeholder.svg" },
  ];
  
  const upcomingAppointments = [
    { id: 5, name: "Michael Brown", date: "Tomorrow", time: "9:00 AM", type: "New Patient", image: "/placeholder.svg" },
    { id: 6, name: "Jessica Martinez", date: "Tomorrow", time: "11:00 AM", type: "Follow-up", image: "/placeholder.svg" },
    { id: 7, name: "David Wilson", date: "May 15", time: "10:30 AM", type: "Consultation", image: "/placeholder.svg" },
  ];
  
  const patients = [
    { 
      id: 1, 
      name: "John Smith", 
      age: 42, 
      gender: "Male",
      lastVisit: "May 5, 2023",
      image: "/placeholder.svg",
      reports: [
        { id: 1, name: "Blood Test Results.pdf", date: "May 5, 2023", type: "Laboratory" },
        { id: 2, "name": "ECG Report.pdf", date: "May 5, 2023", type: "Cardiology" },
        { id: 3, "name": "Previous Visit Notes.pdf", date: "April 2, 2023", type: "Medical Notes" }
      ]
    },
    { 
      id: 2, 
      name: "Emily Johnson", 
      age: 35, 
      gender: "Female",
      lastVisit: "April 28, 2023",
      image: "/placeholder.svg",
      reports: [
        { id: 4, name: "Thyroid Function Test.pdf", date: "April 28, 2023", type: "Laboratory" },
        { id: 5, name: "Previous Visit Notes.pdf", date: "March 15, 2023", type: "Medical Notes" }
      ]
    },
    { 
      id: 3, 
      name: "Robert Williams", 
      age: 58, 
      gender: "Male",
      lastVisit: "April 20, 2023",
      image: "/placeholder.svg",
      reports: [
        { id: 6, name: "Lipid Profile.pdf", date: "April 20, 2023", type: "Laboratory" },
        { id: 7, name: "Stress Test Results.pdf", date: "April 20, 2023", type: "Cardiology" },
        { id: 8, name: "Previous Visit Notes.pdf", date: "March 10, 2023", type: "Medical Notes" }
      ]
    }
  ];
  
  // Quick stats
  const stats = [
    { label: "Appointments Today", value: 8, icon: <Calendar className="h-5 w-5 text-wellify-600" /> },
    { label: "Total Patients", value: 246, icon: <Users className="h-5 w-5 text-accent-600" /> },
    { label: "Pending Reports", value: 12, icon: <FileText className="h-5 w-5 text-amber-600" /> },
    { label: "Messages", value: 5, icon: <MessageSquare className="h-5 w-5 text-blue-600" /> }
  ];

  return (
    // <Layout>
      <div className="container mx-auto px-4 py-12 md:py-24">
        <div className="mb-12">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-wellify-700 to-accent-600 bg-clip-text text-transparent mb-2">
                Doctor Portal
              </h1>
              <p className="text-gray-600">
                Welcome back, Dr. Sarah Johnson
              </p>
            </div>
            <div className="flex mt-4 sm:mt-0 space-x-3">
              <Button variant="outline" size="sm" className="flex items-center">
                <Bell className="h-4 w-4 mr-1" />
                <span className="hidden sm:inline">Notifications</span>
                <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center ml-1">3</span>
              </Button>
              <Button variant="outline" size="sm" className="flex items-center">
                <Settings className="h-4 w-4 mr-1" />
                <span className="hidden sm:inline">Settings</span>
              </Button>
            </div>
          </div>
          
          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {stats.map((stat, index) => (
              <Card key={index} className="bg-white border-wellify-100">
                <CardContent className="p-4 flex items-center">
                  <div className="p-3 rounded-full bg-wellify-50 mr-4">
                    {stat.icon}
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">{stat.label}</p>
                    <h3 className="text-2xl font-bold">{stat.value}</h3>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
        
        <Tabs defaultValue="appointments" className="space-y-8">
          <TabsList className="grid grid-cols-3 w-full max-w-md mx-auto">
            <TabsTrigger value="appointments">Appointments</TabsTrigger>
            <TabsTrigger value="patients">Patients</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>
          
          {/* Appointments Tab */}
          <TabsContent value="appointments">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Today's Schedule */}
              <Card className="border-wellify-200 shadow-sm">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="flex items-center">
                        <Calendar className="mr-2 h-5 w-5 text-wellify-600" />
                        Today's Schedule
                      </CardTitle>
                      <CardDescription>May 10, 2023</CardDescription>
                    </div>
                    <Button variant="outline" size="sm">
                      <Clock className="h-4 w-4 mr-1" />
                      View Calendar
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {todayAppointments.map((appointment) => (
                      <div key={appointment.id} className="flex items-center p-3 rounded-lg border border-gray-100 hover:bg-gray-50">
                        <Avatar className="h-10 w-10 mr-3">
                          <AvatarImage src={appointment.image} alt={appointment.name} />
                          <AvatarFallback className="bg-wellify-100 text-wellify-700">
                            {appointment.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-grow">
                          <div className="font-medium">{appointment.name}</div>
                          <div className="flex items-center text-sm text-gray-500">
                            <Clock className="h-3 w-3 mr-1" />
                            {appointment.time}
                            <span className="mx-1">•</span>
                            {appointment.type}
                          </div>
                        </div>
                        <div>
                          {appointment.status === 'Checked In' ? (
                            <Badge className="bg-green-500">Checked In</Badge>
                          ) : (
                            <Badge variant="outline" className="border-gray-300 text-gray-700">Scheduled</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              
              {/* Upcoming Appointments */}
              <Card className="border-wellify-200 shadow-sm">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="flex items-center">
                        <Calendar className="mr-2 h-5 w-5 text-accent-600" />
                        Upcoming Appointments
                      </CardTitle>
                      <CardDescription>Next 7 days</CardDescription>
                    </div>
                    <Button variant="outline" size="sm">
                      <Clock className="h-4 w-4 mr-1" />
                      Schedule
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {upcomingAppointments.map((appointment) => (
                      <div key={appointment.id} className="flex items-center p-3 rounded-lg border border-gray-100 hover:bg-gray-50">
                        <Avatar className="h-10 w-10 mr-3">
                          <AvatarImage src={appointment.image} alt={appointment.name} />
                          <AvatarFallback className="bg-accent-100 text-accent-700">
                            {appointment.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-grow">
                          <div className="font-medium">{appointment.name}</div>
                          <div className="flex items-center text-sm text-gray-500">
                            <Calendar className="h-3 w-3 mr-1" />
                            {appointment.date}
                            <Clock className="h-3 w-3 mx-1" />
                            {appointment.time}
                            <span className="mx-1">•</span>
                            {appointment.type}
                          </div>
                        </div>
                        <Button variant="outline" size="sm">Details</Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
                <CardFooter className="bg-gray-50 border-t">
                  <Button variant="link" className="mx-auto text-gray-600">
                    View all appointments
                  </Button>
                </CardFooter>
              </Card>
            </div>
            
            {/* Doctor Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mt-8">
              <Card className="border-wellify-200 shadow-sm cursor-pointer hover:border-wellify-400 hover:shadow transition-all">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-wellify-50 flex items-center justify-center">
                    <Clipboard className="h-6 w-6 text-wellify-600" />
                  </div>
                  <h3 className="font-medium mb-2">Patient Notes</h3>
                  <p className="text-sm text-gray-500">Update and access clinical notes</p>
                </CardContent>
              </Card>
              
              <Card className="border-wellify-200 shadow-sm cursor-pointer hover:border-wellify-400 hover:shadow transition-all">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-wellify-50 flex items-center justify-center">
                    <FileUp className="h-6 w-6 text-wellify-600" />
                  </div>
                  <h3 className="font-medium mb-2">Upload Reports</h3>
                  <p className="text-sm text-gray-500">Add new patient reports</p>
                </CardContent>
              </Card>
              
              <Card className="border-wellify-200 shadow-sm cursor-pointer hover:border-wellify-400 hover:shadow transition-all">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-wellify-50 flex items-center justify-center">
                    <MessageSquare className="h-6 w-6 text-wellify-600" />
                  </div>
                  <h3 className="font-medium mb-2">Patient Messages</h3>
                  <p className="text-sm text-gray-500">Respond to patient inquiries</p>
                </CardContent>
              </Card>
              
              <Card className="border-wellify-200 shadow-sm cursor-pointer hover:border-wellify-400 hover:shadow transition-all">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-wellify-50 flex items-center justify-center">
                    <BarChart className="h-6 w-6 text-wellify-600" />
                  </div>
                  <h3 className="font-medium mb-2">Analytics</h3>
                  <p className="text-sm text-gray-500">Patient statistics and trends</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          {/* Patients Tab */}
          <TabsContent value="patients">
            <Card className="border-wellify-200 shadow-sm">
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                  <div>
                    <CardTitle className="flex items-center">
                      <Users className="mr-2 h-5 w-5 text-wellify-600" />
                      Patient Directory
                    </CardTitle>
                    <CardDescription>View and manage your patients</CardDescription>
                  </div>
                  <div className="flex items-center mt-4 sm:mt-0">
                    <div className="relative mr-2">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input 
                        type="text" 
                        placeholder="Search patients..." 
                        className="pl-9 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-wellify-500 focus:border-wellify-500 w-full"
                      />
                    </div>
                    <Button className="bg-wellify-600 hover:bg-wellify-700">
                      Add Patient
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left bg-gray-50">
                        <th className="px-4 py-3 text-sm font-medium text-gray-600">Patient</th>
                        <th className="px-4 py-3 text-sm font-medium text-gray-600">Age</th>
                        <th className="px-4 py-3 text-sm font-medium text-gray-600">Gender</th>
                        <th className="px-4 py-3 text-sm font-medium text-gray-600">Last Visit</th>
                        <th className="px-4 py-3 text-sm font-medium text-gray-600">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {patients.map((patient) => (
                        <tr key={patient.id} className="hover:bg-gray-50">
                          <td className="px-4 py-4">
                            <div className="flex items-center">
                              <Avatar className="h-8 w-8 mr-2">
                                <AvatarImage src={patient.image} alt={patient.name} />
                                <AvatarFallback className="bg-wellify-100 text-wellify-700">
                                  {patient.name.split(' ').map(n => n[0]).join('')}
                                </AvatarFallback>
                              </Avatar>
                              <span className="font-medium">{patient.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4">{patient.age}</td>
                          <td className="px-4 py-4">{patient.gender}</td>
                          <td className="px-4 py-4">{patient.lastVisit}</td>
                          <td className="px-4 py-4">
                            <div className="flex space-x-2">
                              <Button variant="outline" size="sm">View</Button>
                              <Button variant="outline" size="sm">Reports</Button>
                              <Button variant="outline" size="sm">Message</Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between items-center bg-gray-50 border-t">
                <div className="text-sm text-gray-500">Showing 3 of 246 patients</div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" disabled>Previous</Button>
                  <Button variant="outline" size="sm">Next</Button>
                </div>
              </CardFooter>
            </Card>
          </TabsContent>
          
          {/* Reports Tab */}
          <TabsContent value="reports">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Patient List */}
              <Card className="border-wellify-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Users className="mr-2 h-5 w-5 text-wellify-600" />
                    Select Patient
                  </CardTitle>
                  <div className="relative mt-2">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input 
                      type="text" 
                      placeholder="Search patients..." 
                      className="pl-9 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-wellify-500 focus:border-wellify-500 w-full"
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="divide-y">
                    {patients.map((patient) => (
                      <div 
                        key={patient.id} 
                        className={`p-3 cursor-pointer ${selectedPatient === patient.name ? 'bg-wellify-50' : 'hover:bg-gray-50'}`}
                        onClick={() => setSelectedPatient(patient.name)}
                      >
                        <div className="flex items-center">
                          <Avatar className="h-10 w-10 mr-3">
                            <AvatarImage src={patient.image} alt={patient.name} />
                            <AvatarFallback className="bg-wellify-100 text-wellify-700">
                              {patient.name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{patient.name}</div>
                            <div className="text-sm text-gray-500">
                              {patient.age} years • {patient.gender}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              
              {/* Reports Display */}
              <div className="lg:col-span-2">
                {selectedPatient ? (
                  <Card className="border-wellify-200 shadow-sm">
                    <CardHeader>
                      <div className="flex justify-between items-center">
                        <div>
                          <CardTitle className="flex items-center">
                            <FileText className="mr-2 h-5 w-5 text-wellify-600" />
                            Patient Reports
                          </CardTitle>
                          <CardDescription>
                            {selectedPatient}'s medical reports and documents
                          </CardDescription>
                        </div>
                        <Button className="bg-wellify-600 hover:bg-wellify-700">
                          <FileUp className="mr-2 h-4 w-4" />
                          Upload New
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="text-left bg-gray-50">
                              <th className="px-4 py-3 text-sm font-medium text-gray-600">Document</th>
                              <th className="px-4 py-3 text-sm font-medium text-gray-600">Type</th>
                              <th className="px-4 py-3 text-sm font-medium text-gray-600">Date</th>
                              <th className="px-4 py-3 text-sm font-medium text-gray-600">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {patients.find(p => p.name === selectedPatient)?.reports.map((report) => (
                              <tr key={report.id} className="hover:bg-gray-50">
                                <td className="px-4 py-4">
                                  <div className="flex items-center">
                                    <FileText className="h-4 w-4 text-wellify-600 mr-2" />
                                    <span className="font-medium">{report.name}</span>
                                  </div>
                                </td>
                                <td className="px-4 py-4">
                                  <Badge variant="outline" className={
                                    report.type === 'Laboratory' 
                                      ? 'border-blue-200 text-blue-700 bg-blue-50' 
                                      : report.type === 'Cardiology'
                                        ? 'border-red-200 text-red-700 bg-red-50'
                                        : 'border-gray-200 text-gray-700 bg-gray-50'
                                  }>
                                    {report.type}
                                  </Badge>
                                </td>
                                <td className="px-4 py-4">{report.date}</td>
                                <td className="px-4 py-4">
                                  <div className="flex space-x-2">
                                    <Button variant="outline" size="sm">View</Button>
                                    <Button variant="outline" size="sm">Download</Button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <Card className="border-wellify-200 shadow-sm">
                    <CardContent className="p-12 text-center">
                      <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <FileText className="h-8 w-8 text-gray-400" />
                      </div>
                      <h3 className="font-medium text-xl text-gray-700 mb-2">Select a Patient</h3>
                      <p className="text-gray-500">
                        Please select a patient from the list to view their medical reports and documents.
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    // </Layout>
  );
};

export default DoctorPortal;
