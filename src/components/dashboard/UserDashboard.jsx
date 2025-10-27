import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { jobsAPI, applicationsAPI } from '../../services/api';

const UserDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({
    totalJobs: 0,
    myApplications: 0,
    pendingApplications: 0
  });
  const [loading, setLoading] = useState(true);
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicationForm, setApplicationForm] = useState({
    cover_letter: '',
    resume: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [jobsResponse, applicationsResponse] = await Promise.all([
        jobsAPI.getAll(),
        applicationsAPI.getMyApplications()
      ]);
      
      setJobs(jobsResponse.data.data || []);
      setApplications(applicationsResponse.data || []);
      
      setStats({
        totalJobs: jobsResponse.data.data?.length || 0,
        myApplications: applicationsResponse.data?.length || 0,
        pendingApplications: applicationsResponse.data?.filter(app => app.status === 'pending').length || 0
      });
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (job) => {
    setSelectedJob(job);
    setApplicationForm({
      cover_letter: '',
      resume: ''
    });
    setShowApplicationForm(true);
  };

  const submitApplication = async (e) => {
    e.preventDefault();
    try {
      await applicationsAPI.apply({
        job_id: selectedJob.id,
        cover_letter: applicationForm.cover_letter,
        resume: applicationForm.resume
      });
      alert('✅ Application submitted successfully!');
      setShowApplicationForm(false);
      setSelectedJob(null);
      fetchData();
    } catch (error) {
      console.error('Error submitting application:', error);
      alert('❌ Error submitting application. Please try again.');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setApplicationForm(prev => ({
      ...prev,
      [name]: value
    }));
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
          <h1 className="text-3xl font-bold text-gray-900">Job Seeker Dashboard</h1>
          <p className="text-gray-600 mt-2">Find your dream job and track applications</p>
        </div>
        <Link
          to="/jobs"
          className="btn btn-user flex items-center space-x-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <span>Browse All Jobs</span>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-content">
            <div className="stat-number">{stats.totalJobs}</div>
            <div className="stat-label">Available Jobs</div>
          </div>
        </div>
        
        <div className="stat-card" style={{background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'}}>
          <div className="stat-card-content">
            <div className="stat-number">{stats.myApplications}</div>
            <div className="stat-label">My Applications</div>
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
            <Link
              to="/jobs"
              className="action-btn action-btn-primary flex flex-col items-center justify-center"
            >
              <svg className="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span className="font-semibold">Browse Jobs</span>
              <span className="text-sm opacity-90 mt-1">Find job opportunities</span>
            </Link>

            <Link
              to="/my-applications"
              className="action-btn flex flex-col items-center justify-center hover-lift"
            >
              <svg className="w-8 h-8 mb-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="font-semibold">My Applications</span>
              <span className="text-sm text-gray-500 mt-1">Track your applications</span>
            </Link>

            <button className="action-btn flex flex-col items-center justify-center hover-lift">
              <svg className="w-8 h-8 mb-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="font-semibold">My Profile</span>
              <span className="text-sm text-gray-500 mt-1">Update your information</span>
            </button>

            <button className="action-btn flex flex-col items-center justify-center hover-lift">
              <svg className="w-8 h-8 mb-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="font-semibold">Settings</span>
              <span className="text-sm text-gray-500 mt-1">Account preferences</span>
            </button>
          </div>
        </div>
      </div>

      {/* Application Form Modal */}
      {showApplicationForm && selectedJob && (
        <div className="modal-overlay">
          <div className="modal-content" style={{maxWidth: '600px'}}>
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Apply for Job</h3>
                  <p className="text-gray-600 mt-1">{selectedJob.title} at {selectedJob.company}</p>
                </div>
                <button
                  onClick={() => setShowApplicationForm(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  &times;
                </button>
              </div>
              
              <form onSubmit={submitApplication} className="space-y-6">
                <div className="form-group">
                  <label className="form-label">Cover Letter *</label>
                  <textarea
                    name="cover_letter"
                    required
                    rows={6}
                    className="form-input form-textarea"
                    value={applicationForm.cover_letter}
                    onChange={handleInputChange}
                    placeholder="Explain why you are interested in this position and why you would be a good fit..."
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Resume/CV Link (Optional)</label>
                  <input
                    type="url"
                    name="resume"
                    className="form-input"
                    value={applicationForm.resume}
                    onChange={handleInputChange}
                    placeholder="https://linkedin.com/in/yourprofile or Google Drive link"
                  />
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-start">
                    <svg className="w-5 h-5 text-blue-600 mt-0.5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="text-sm text-blue-700">
                        <strong>Note:</strong> Your profile information (name, email, phone) will be shared with the employer when you apply.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowApplicationForm(false)}
                    className="btn btn-outline"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-user"
                  >
                    Submit Application
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Recent Jobs */}
      <div className="card">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Recent Job Opportunities</h2>
            <Link to="/jobs" className="btn btn-outline">
              View All Jobs
            </Link>
          </div>
          <div className="space-y-4">
            {jobs.slice(0, 5).map(job => (
              <div key={job.id} className="dashboard-card">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 text-lg">{job.title}</h3>
                    <p className="text-gray-600 mt-1">{job.company} • {job.location}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {job.employment_type && (
                        <span className="badge badge-info text-xs">
                          {job.employment_type}
                        </span>
                      )}
                      {job.salary && (
                        <span className="badge badge-warning text-xs">
                          {job.salary}
                        </span>
                      )}
                    </div>
                    <p className="text-gray-500 mt-2 line-clamp-2">{job.description}</p>
                  </div>
                  <button
                    onClick={() => handleApply(job)}
                    className="btn btn-user ml-4"
                  >
                    Apply Now
                  </button>
                </div>
              </div>
            ))}
            {jobs.length === 0 && (
              <div className="text-center py-8">
                <p className="text-gray-500">No jobs available at the moment.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* My Applications */}
      <div className="card">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">My Recent Applications</h2>
            <Link to="/my-applications" className="btn btn-outline">
              View All
            </Link>
          </div>
          <div className="space-y-4">
            {applications.slice(0, 3).map(application => (
              <div key={application.id} className="dashboard-card">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-gray-900">{application.job?.title}</h4>
                    <p className="text-gray-600">{application.job?.company}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Applied: {new Date(application.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`badge ${
                    application.status === 'accepted' ? 'badge-success' :
                    application.status === 'rejected' ? 'badge-error' :
                    'badge-warning'
                  }`}>
                    {application.status}
                  </span>
                </div>
              </div>
            ))}
            {applications.length === 0 && (
              <div className="text-center py-8">
                <p className="text-gray-500">You haven't applied to any jobs yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;