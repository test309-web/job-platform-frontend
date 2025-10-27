import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { jobsAPI, applicationsAPI } from '../../services/api';

const EmployerDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({
    totalJobs: 0,
    totalApplications: 0,
    pendingApplications: 0
  });
  const [loading, setLoading] = useState(true);
  const [showJobForm, setShowJobForm] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [jobApplications, setJobApplications] = useState([]);
  const [showApplications, setShowApplications] = useState(false);
  
  const [jobForm, setJobForm] = useState({
    title: '',
    company: '',
    location: '',
    description: '',
    requirements: '',
    salary: '',
    employment_type: '',
    category: ''
  });

  useEffect(() => {
    fetchEmployerData();
  }, []);

  const fetchEmployerData = async () => {
    try {
      const jobsResponse = await jobsAPI.getEmployerJobs();
      const employerJobs = jobsResponse.data || [];
      
      setJobs(employerJobs);
      
      let totalApplications = 0;
      let pendingApplications = 0;

      for (const job of employerJobs) {
        try {
          const appsResponse = await applicationsAPI.getJobApplications(job.id);
          const applications = appsResponse.data || [];
          totalApplications += applications.length;
          pendingApplications += applications.filter(app => app.status === 'pending').length;
        } catch (error) {
          console.error(`Error fetching applications for job ${job.id}:`, error);
        }
      }

      setStats({
        totalJobs: employerJobs.length,
        totalApplications,
        pendingApplications
      });
    } catch (error) {
      console.error('Error fetching employer data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    try {
      if (editingJob) {
        await jobsAPI.update(editingJob.id, jobForm);
        alert('✅ Job updated successfully!');
      } else {
        await jobsAPI.create(jobForm);
        alert('✅ Job posted successfully!');
      }
      setShowJobForm(false);
      setEditingJob(null);
      setJobForm({
        title: '', company: '', location: '', description: '', requirements: '',
        salary: '', employment_type: '', category: ''
      });
      fetchEmployerData();
    } catch (error) {
      console.error('Error creating/updating job:', error);
      alert('❌ Error. Please try again.');
    }
  };

  const handleEditJob = (job) => {
    setEditingJob(job);
    setJobForm({
      title: job.title,
      company: job.company,
      location: job.location,
      description: job.description,
      requirements: job.requirements || '',
      salary: job.salary || '',
      employment_type: job.employment_type || '',
      category: job.category || ''
    });
    setShowJobForm(true);
  };

  const handleDeleteJob = async (jobId) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await jobsAPI.delete(jobId);
        alert('✅ Job deleted successfully!');
        fetchEmployerData();
      } catch (error) {
        console.error('Error deleting job:', error);
        alert('❌ Error deleting job. Please try again.');
      }
    }
  };

  const handleViewApplications = async (job) => {
    try {
      const response = await applicationsAPI.getJobApplications(job.id);
      setJobApplications(response.data || []);
      setSelectedJob(job);
      setShowApplications(true);
    } catch (error) {
      console.error('Error fetching applications:', error);
      alert('❌ Error loading applications.');
    }
  };

  const handleApplicationStatus = async (applicationId, status) => {
    try {
      await applicationsAPI.updateStatus(applicationId, status);
      alert(`✅ Application ${status} successfully!`);
      // Refresh applications
      if (selectedJob) {
        const response = await applicationsAPI.getJobApplications(selectedJob.id);
        setJobApplications(response.data || []);
      }
    } catch (error) {
      console.error('Error updating application status:', error);
      alert('❌ Error updating application.');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setJobForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const openJobForm = () => {
    setEditingJob(null);
    setJobForm({
      title: '', company: '', location: '', description: '', requirements: '',
      salary: '', employment_type: '', category: ''
    });
    setShowJobForm(true);
  };

  const closeJobForm = () => {
    setShowJobForm(false);
    setEditingJob(null);
    setJobForm({
      title: '', company: '', location: '', description: '', requirements: '',
      salary: '', employment_type: '', category: ''
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="loading-spinner rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Employer Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage your job posts and applications</p>
        </div>
        <button
          onClick={openJobForm}
          className="btn btn-job flex items-center space-x-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>Post New Job</span>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-content">
            <div className="stat-number">{stats.totalJobs}</div>
            <div className="stat-label">Total Jobs</div>
          </div>
        </div>
        
        <div className="stat-card" style={{background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'}}>
          <div className="stat-card-content">
            <div className="stat-number">{stats.totalApplications}</div>
            <div className="stat-label">Total Applications</div>
          </div>
        </div>
        
        <div className="stat-card" style={{background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'}}>
          <div className="stat-card-content">
            <div className="stat-number">{stats.pendingApplications}</div>
            <div className="stat-label">Pending Reviews</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="actions-grid">
            <button
              onClick={openJobForm}
              className="action-btn action-btn-primary flex flex-col items-center justify-center"
            >
              <svg className="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span className="font-semibold">Post New Job</span>
              <span className="text-sm opacity-90 mt-1">Create a new job posting</span>
            </button>

            <Link
              to="/jobs"
              className="action-btn flex flex-col items-center justify-center hover-lift"
            >
              <svg className="w-8 h-8 mb-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span className="font-semibold">Browse Jobs</span>
              <span className="text-sm text-gray-500 mt-1">Explore all job opportunities</span>
            </Link>

            <button className="action-btn flex flex-col items-center justify-center hover-lift">
              <svg className="w-8 h-8 mb-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span className="font-semibold">View Applicants</span>
              <span className="text-sm text-gray-500 mt-1">Manage job applications</span>
            </button>

            <button className="action-btn flex flex-col items-center justify-center hover-lift">
              <svg className="w-8 h-8 mb-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="font-semibold">Company Settings</span>
              <span className="text-sm text-gray-500 mt-1">Update company information</span>
            </button>
          </div>
        </div>
      </div>

      {/* Job Form Modal */}
      {showJobForm && (
        <div className="modal-overlay">
          <div className="modal-content" style={{maxWidth: '600px'}}>
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900">
                  {editingJob ? 'Edit Job' : 'Post New Job'}
                </h3>
                <button
                  onClick={closeJobForm}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  &times;
                </button>
              </div>
              
              <form onSubmit={handleCreateJob} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="form-group">
                    <label className="form-label">Job Title *</label>
                    <input
                      type="text"
                      name="title"
                      required
                      className="form-input"
                      value={jobForm.title}
                      onChange={handleInputChange}
                      placeholder="e.g., Senior Web Developer"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Company *</label>
                    <input
                      type="text"
                      name="company"
                      required
                      className="form-input"
                      value={jobForm.company}
                      onChange={handleInputChange}
                      placeholder="Your company name"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="form-group">
                    <label className="form-label">Location *</label>
                    <input
                      type="text"
                      name="location"
                      required
                      className="form-input"
                      value={jobForm.location}
                      onChange={handleInputChange}
                      placeholder="e.g., New York, NY or Remote"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Salary</label>
                    <input
                      type="text"
                      name="salary"
                      className="form-input"
                      value={jobForm.salary}
                      onChange={handleInputChange}
                      placeholder="e.g., $80,000 - $100,000"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="form-group">
                    <label className="form-label">Employment Type</label>
                    <select
                      name="employment_type"
                      className="form-input form-select"
                      value={jobForm.employment_type}
                      onChange={handleInputChange}
                    >
                      <option value="">Select Employment Type</option>
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Internship">Internship</option>
                      <option value="Remote">Remote</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select
                      name="category"
                      className="form-input form-select"
                      value={jobForm.category}
                      onChange={handleInputChange}
                    >
                      <option value="">Select Category</option>
                      <option value="Technology">Technology</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Sales">Sales</option>
                      <option value="Design">Design</option>
                      <option value="Finance">Finance</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Education">Education</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Job Description *</label>
                  <textarea
                    name="description"
                    required
                    rows={6}
                    className="form-input form-textarea"
                    value={jobForm.description}
                    onChange={handleInputChange}
                    placeholder="Describe the job responsibilities, requirements, and what you're looking for in a candidate..."
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Requirements & Qualifications</label>
                  <textarea
                    name="requirements"
                    rows={4}
                    className="form-input form-textarea"
                    value={jobForm.requirements}
                    onChange={handleInputChange}
                    placeholder="List the required skills, experience, education, and qualifications..."
                  />
                </div>

                <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={closeJobForm}
                    className="btn btn-outline"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-job"
                  >
                    {editingJob ? 'Update Job' : 'Post Job'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Applications Modal */}
      {showApplications && (
        <div className="modal-overlay">
          <div className="modal-content" style={{maxWidth: '800px'}}>
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Job Applications</h3>
                  <p className="text-gray-600 mt-1">{selectedJob?.title}</p>
                </div>
                <button
                  onClick={() => setShowApplications(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  &times;
                </button>
              </div>

              <div className="space-y-4">
                {jobApplications.length > 0 ? (
                  jobApplications.map(application => (
                    <div key={application.id} className="dashboard-card">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-semibold text-lg text-gray-900">
                            {application.user?.name}
                          </h4>
                          <div className="mt-2 space-y-1">
                            <p className="text-gray-600">
                              <strong>Email:</strong> {application.user?.email}
                            </p>
                            {application.user?.phone && (
                              <p className="text-gray-600">
                                <strong>Phone:</strong> {application.user.phone}
                              </p>
                            )}
                            <p className="text-gray-600">
                              <strong>Applied:</strong> {new Date(application.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          
                          {application.cover_letter && (
                            <div className="mt-3">
                              <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">
                                {application.cover_letter}
                              </p>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex flex-col space-y-2 ml-4">
                          <span className={`badge ${
                            application.status === 'accepted' ? 'badge-success' :
                            application.status === 'rejected' ? 'badge-error' :
                            'badge-warning'
                          }`}>
                            {application.status}
                          </span>
                          
                          {application.status === 'pending' && (
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleApplicationStatus(application.id, 'accepted')}
                                className="btn btn-success text-sm px-3 py-1"
                              >
                                Accept
                              </button>
                              <button
                                onClick={() => handleApplicationStatus(application.id, 'rejected')}
                                className="btn btn-danger text-sm px-3 py-1"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                          
                          <a
                            href={`mailto:${application.user?.email}`}
                            className="btn btn-outline text-sm px-3 py-1"
                          >
                            Contact
                          </a>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <h4 className="text-lg font-medium text-gray-900 mb-2">No applications yet</h4>
                    <p className="text-gray-500">No one has applied to this job yet.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* My Jobs Section */}
      <div className="card">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">My Job Posts</h2>
            <div className="flex items-center space-x-4">
              <span className="badge badge-purple">
                {jobs.length} {jobs.length === 1 ? 'job' : 'jobs'}
              </span>
              <button
                onClick={openJobForm}
                className="btn btn-employer"
              >
                + Post New Job
              </button>
            </div>
          </div>

          <div className="space-y-6">
            {jobs.length > 0 ? (
              jobs.map(job => (
                <div key={job.id} className="dashboard-card">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">{job.title}</h3>
                      <p className="text-lg text-gray-600 mb-3">{job.company} • {job.location}</p>
                      
                      <div className="flex flex-wrap gap-2 mb-4">
                        <span className={`badge ${job.is_active ? 'badge-success' : 'badge-error'}`}>
                          {job.is_active ? 'Active' : 'Inactive'}
                        </span>
                        {job.employment_type && (
                          <span className="badge badge-info">
                            {job.employment_type}
                          </span>
                        )}
                        {job.category && (
                          <span className="badge badge-purple">
                            {job.category}
                          </span>
                        )}
                        {job.salary && (
                          <span className="badge badge-warning">
                            {job.salary}
                          </span>
                        )}
                      </div>

                      <p className="text-gray-700 mb-4 line-clamp-3">{job.description}</p>
                    </div>
                    
                    <div className="flex flex-col space-y-2 ml-6">
                      <button 
                        onClick={() => handleEditJob(job)}
                        className="btn btn-outline"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDeleteJob(job.id)}
                        className="btn btn-danger"
                      >
                        Delete
                      </button>
                      <button 
                        onClick={() => handleViewApplications(job)}
                        className="btn btn-success"
                      >
                        View Applicants ({job.applications_count || 0})
                      </button>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t border-gray-200">
                    <div className="flex justify-between items-center text-sm text-gray-500">
                      <span>Posted: {new Date(job.created_at).toLocaleDateString()}</span>
                      <span>Last updated: {new Date(job.updated_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-16">
                <div className="floating">
                  <svg className="mx-auto h-24 w-24 text-gray-400 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-medium text-gray-900 mb-3">No jobs posted yet</h3>
                <p className="text-gray-500 mb-8 max-w-md mx-auto text-lg">
                  Start building your team by posting your first job opportunity. Reach qualified candidates and find the perfect fit for your company.
                </p>
                <button
                  onClick={openJobForm}
                  className="btn btn-job text-lg px-8 py-4"
                >
                  🚀 Post Your First Job
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployerDashboard;