
const API_BASE_URL = "http://localhost:8000/api";
import { formatDistanceToNowStrict, differenceInHours, differenceInDays, differenceInMonths, differenceInMinutes, } from "date-fns";

// function for fetch roles 
export const fetchRoles = async () => {
    const res = await fetch(`${API_BASE_URL}/roles/`, {
    });

    const data = await res.json();
    return  data;
  };




  const handleResponse = async (res) => {
    if (res.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/auth/login";
      return;
    }
  
    if (!res.ok) {
      let errorMessage = "Something went wrong";
      try {
        const errorData = await res.json();
        errorMessage = errorData.detail || errorData.message || JSON.stringify(errorData);
      } catch {
        errorMessage = await res.text();
      }
      throw new Error(errorMessage);
    }
  
    const contentType = res.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      return await res.json();
    }
  
    return null;
  };
  
  const getAuthHeaders = (token) => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  });


// function for fetch sidebar
export const fetchSidebar = async (token) => {
  const res = await fetch(`${API_BASE_URL}/sidebar`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  return handleResponse(res);
};



  export const fetchUserProfile = async (token) => {
    const res = await fetch(`${API_BASE_URL}/auth/user-details`, {
      method: "GET",
      headers: getAuthHeaders(token),
    });
    return handleResponse(res);
  };


// function for fetch tech stack
export const fetchTechStacks = async (token) => {
  const res = await fetch(`${API_BASE_URL}/all-tech`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
}


// function for fetch projects 
export const fetchProjects = async (token) => {
  const res = await fetch(`${API_BASE_URL}/projects/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
}


// function for fetch projects based on id 

export const fetchProjectDetails = async (id,token) => {
  const res = await fetch(`${API_BASE_URL}/projects/${id}`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
}



// function fetch company stats cards data
export const fetchCompanyStatsCardsDetails = async (token) => {
  const res = await fetch(`${API_BASE_URL}/company-stats`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
}


// function fetch agency stats cards data
export const fetchAgencyStatsCardsDetails = async (token) => {
  const res = await fetch(`${API_BASE_URL}/agency-stats`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
}


// function fetch admin stats cards data
export const fetchAdminStatsCardsDetails = async (token) => {
  const res = await fetch(`${API_BASE_URL}/admin-stats`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
}




// function for fetch all proposal to relativ project 


// fetch agency dashboard data
export const fetchAgencyDashboard = async (token) => {
  const res = await fetch(`${API_BASE_URL}/agency/dashboard`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
}






// smart time date day minutes hours months function 
export const formatSmartTime = (dateString) => {
  if (!dateString) return "Unknown";

  const date = new Date(dateString);
  const now = new Date();

  const minutes = differenceInMinutes(now, date);
  const hours = differenceInHours(now, date);
  const days = differenceInDays(now, date);
  const months = differenceInMonths(now, date);

  if (minutes < 1) {
    return "Just now";
  } else if (minutes < 60) {
    return `${minutes} minute${minutes !== 1 ? "s" : ""} ago`;
  } else if (hours < 24) {
    return `${hours} hour${hours !== 1 ? "s" : ""} ago`;
  } else if (days < 30) {
    return `${days} day${days !== 1 ? "s" : ""} ago`;
  } else {
    return `${months} month${months !== 1 ? "s" : ""} ago`;
  }
};


// function to format date
export const formatDate = (dateString) => {
  if (!dateString) return "Not specified";
  try {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch (e) {
    console.error("Invalid date string:", dateString, e);
    return "Invalid Date";
  }
};

// function to format currency
export const formatCurrency = (amount) => {
  if (!amount) return "$0";
  const numericAmount = parseFloat(amount);
  if (isNaN(numericAmount)) {
    console.error("Invalid currency amount:", amount);
    return "$0";
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(numericAmount);
};


// function for create proposal
export const createProposal = async (projectId, proposalData, token) => {
  const res = await fetch(`${API_BASE_URL}/projects/${projectId}/proposals`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(proposalData),
  });

  return handleResponse(res);
}



export const submitProposal = async (projectId, proposalData, token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/projects/${projectId}/proposals`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(proposalData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to submit proposal');
    }

    return await response.json();
  } catch (error) {
    console.error('Error submitting proposal:', error);
    throw error;
  }
};



// function for fetch notifications
export const fetchNotifications = async (token) => {
  const res = await fetch(`${API_BASE_URL}/notifications/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
}

// function for fecth notification based on id
export const fetchNotificationsBasedId = async (token, id) => {
  const res = await fetch(`${API_BASE_URL}/notifications/${id}`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
}


// function for mark notification as read
export const markNotificationAsRead = async (token, notificationId) => {
  const res = await fetch(`${API_BASE_URL}/notifications/${notificationId}/mark-read/`, {
    method: "POST",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
}




// functin for fecth proposal for related agency

export const fetchAgencyProposals = async (token) => {
  const res = await fetch(`${API_BASE_URL}/agency/proposals`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
}

// function for fecth proposal related company 
export const fetchCompanyProposals = async (token) => {
  const res = await fetch(`${API_BASE_URL}/company/proposals`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
}
// function for fetch proposal by id
export const fetchProposalById = async (token, proposalId) => {
  const res = await fetch(`${API_BASE_URL}/proposals-details/${proposalId}`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
}



// function for fetch proposal status by project id 

export const fetchProposalByProjectId = async (token, projectId) => {
  const res = await fetch(`${API_BASE_URL}/proposals/project/${projectId}`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
}


// function for filter

export const fetchProjectsFiltered = async (token, filters) => {
  const queryParams = new URLSearchParams();
  if (filters.searchTerm) {
    queryParams.append("search", filters.searchTerm);
  }
  if (filters.techStack?.length) {
    queryParams.append("tech_stack", filters.techStack.join(","));
  }
  if (filters.budgetMin) {
    queryParams.append("budget_min", filters.budgetMin);
  }
  if (filters.budgetMax) {
    queryParams.append("budget_max", filters.budgetMax);
  }
  if (filters.timeline) {
    queryParams.append("timeline", filters.timeline);
  }
  if (filters.region?.length) {
    queryParams.append("region", filters.region.join(","));
  }
  if (filters.status?.length) {
    queryParams.append("status", filters.status.join(","));
  }
  const response = await fetch(
    `${API_BASE_URL}/projects?${queryParams.toString()}`,
    {
      method: "GET",
      headers: getAuthHeaders(token),
    }
  );
  if (!response.ok) {
    throw new Error(`Error fetching filtered projects: ${response.statusText}`);
  }
  return await response.json(); 
};


// function for proposal count 
export const fetchProposalcount = async (token, projectId) => {
  const res = await fetch(`${API_BASE_URL}/proposals/${projectId}`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
}


export const fetchAgencyContact = async (token, userId) => {
  const res = await fetch(`${API_BASE_URL}/auth/users/${userId}`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
}


// function for clear all filter 
export const handleClearFilters = (setFilters) => {
  setFilters({
    techStack: [],
    timeline: "",
    region: [],
    budgetMin: "",
    budgetMax: "",
    searchTerm: "",
  });
};


// function for fetch company profile
export const fetchCompanyProfile = async(token, userId) => {
  const res = await fetch(`${API_BASE_URL}/company/profile/${userId}`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);

}

// function for fetch agecny profile
export const fetchAgencyProfile = async(token, userId) => {
  const res = await fetch(`${API_BASE_URL}/agency/profile/${userId}`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);

}


// function for fetch company profile
export const fetchAdminProfile = async(token, userId) => {
  const res = await fetch(`${API_BASE_URL}/admin/profile/${userId}`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);

}


// function for get communication list that who submitted their proposal and status is Detailed Proposal Submitted

export const fetchAgencyList = async(token) => {
  const res = await fetch(`${API_BASE_URL}/message/user-list`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);

}


// function for time format in messaging
export const formatTimestamp = (timestamp) => {
  const date = new Date(timestamp);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const messageDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  if (messageDate.getTime() === today.getTime()) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); 
  } else if (messageDate.getTime() === new Date(today.getTime() - (24 * 60 * 60 * 1000)).getTime()) {
    return `Yesterday, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`; 
  } else {
    return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }); 
  }
};


// function for generate name 
export const generateAvatarFromName = (name) => {
  if (!name) return '';
  const names = name.split(' ');
  let initials = names[0].charAt(0).toUpperCase();
  if (names.length > 1) {
    initials += names[names.length - 1].charAt(0).toUpperCase();
  }
  return initials;
};



//---------------------------------------------------- kanban board ---------------------------------------------------------------

// fetch column of kanban board for realed project 
export const fetchKanbanColumns = async(token, projectId) => {
  const res = await fetch(`${API_BASE_URL}/kanban-columns/${projectId}`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);

}




//---------------------------------------------------- tasks---------------------------------------------------------------
// fetch column of kanban board for realed project 
export const fetchTask = async(token, projectId) => {
  const res = await fetch(`${API_BASE_URL}/fetch-tasks/${projectId}`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);

}



const createFilteredUrl = (baseUrl, filters) => {
  const url = new URL(baseUrl);
  for (const key in filters) {
    if (filters[key] && filters[key] !== "All") {
      url.searchParams.append(key, filters[key]);
    }
  }
  return url.toString();
};


export const fetchTasksWithFilters = async (token, projectId, filters) => {
  const url = createFilteredUrl( `${API_BASE_URL}/fetch-tasks/${projectId}`, filters);

  console.log('url ====<<<>>>>', url);

  const res = await fetch(url, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
};

// function for fetch task based on id
export const fetchTaskById = async (token, taskId) => {
  const res = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
}




// function for fetch company payment history 
export const fetchCompanyPaymentHistory = async (token) => {
  const res = await fetch(`${API_BASE_URL}/payments/company-history`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
}


// function for payment details based on id 

export const fetchCompanyPaymentDetails = async (token, paymentId) => {
  const res = await fetch(`${API_BASE_URL}/payments/company-details/${paymentId}`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
}




// function for fetch agency payment history 
export const fetchAgencyPaymentHistory = async (token) => {
  const res = await fetch(`${API_BASE_URL}/payments/agency-history`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
}


// function for payment details based on id 

export const fetchAgencyPaymentDetails = async (token, paymentId) => {
  const res = await fetch(`${API_BASE_URL}/payments/agency-details/${paymentId}`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return handleResponse(res);
}
