// Popup script for PAF Blocker
document.addEventListener('DOMContentLoaded', function() {
  const websiteInput = document.getElementById('websiteInput');
  const addButton = document.getElementById('addButton');
  const blockedList = document.getElementById('blockedList');
  const clearAllButton = document.getElementById('clearAllButton');
  const statsText = document.getElementById('statsText');

  // Load and display blocked sites
  loadBlockedSites();

  // Add website button click handler
  addButton.addEventListener('click', addWebsite);

  // Enter key handler for input
  websiteInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      addWebsite();
    }
  });

  // Clear all button handler
  clearAllButton.addEventListener('click', clearAllSites);

  function loadBlockedSites() {
    chrome.storage.sync.get(['blockedSites'], function(result) {
      const blockedSites = result.blockedSites || [];
      displayBlockedSites(blockedSites);
      updateStats(blockedSites.length);
    });
  }

  function displayBlockedSites(sites) {
    blockedList.innerHTML = '';

    if (sites.length === 0) {
      blockedList.innerHTML = '<div class="empty-state">No websites blocked yet</div>';
      return;
    }

    sites.forEach(function(site, index) {
      const item = document.createElement('div');
      item.className = 'blocked-item';
      item.innerHTML = `
        <span class="site-url">${escapeHtml(site)}</span>
        <button class="remove-button" data-site="${escapeHtml(site)}">Remove</button>
      `;
      blockedList.appendChild(item);
    });

    // Add remove button handlers
    const removeButtons = blockedList.querySelectorAll('.remove-button');
    removeButtons.forEach(button => {
      button.addEventListener('click', function() {
        const siteToRemove = this.getAttribute('data-site');
        removeSite(siteToRemove);
      });
    });
  }

  function addWebsite() {
    const website = websiteInput.value.trim().toLowerCase();
    
    if (!website) {
      showMessage('Please enter a website URL', 'error');
      return;
    }

    // Clean up the URL (remove protocol, www, etc.)
    const cleanWebsite = cleanUrl(website);
    
    if (!isValidDomain(cleanWebsite)) {
      showMessage('Please enter a valid domain (e.g., example.com)', 'error');
      return;
    }

    chrome.storage.sync.get(['blockedSites'], function(result) {
      const blockedSites = result.blockedSites || [];
      
      if (blockedSites.includes(cleanWebsite)) {
        showMessage('Website is already blocked', 'error');
        return;
      }

      blockedSites.push(cleanWebsite);
      chrome.storage.sync.set({ blockedSites: blockedSites }, function() {
        websiteInput.value = '';
        showMessage(`${cleanWebsite} has been blocked`, 'success');
        loadBlockedSites();
      });
    });
  }

  function removeSite(site) {
    chrome.storage.sync.get(['blockedSites'], function(result) {
      const blockedSites = result.blockedSites || [];
      const updatedSites = blockedSites.filter(s => s !== site);
      
      chrome.storage.sync.set({ blockedSites: updatedSites }, function() {
        showMessage(`${site} has been unblocked`, 'success');
        loadBlockedSites();
      });
    });
  }

  function clearAllSites() {
    if (confirm('Are you sure you want to remove all blocked websites?')) {
      chrome.storage.sync.set({ blockedSites: [] }, function() {
        showMessage('All websites have been unblocked', 'success');
        loadBlockedSites();
      });
    }
  }

  function cleanUrl(url) {
    // Remove protocol
    url = url.replace(/^https?:\/\//, '');
    // Remove www.
    url = url.replace(/^www\./, '');
    // Remove trailing slash and path
    url = url.split('/')[0];
    // Remove port numbers
    url = url.split(':')[0];
    return url;
  }

  function isValidDomain(domain) {
    const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9](?:\.[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9])*$/;
    return domainRegex.test(domain) && domain.includes('.');
  }

  function updateStats(count) {
    if (count === 0) {
      statsText.textContent = 'No websites currently blocked';
    } else if (count === 1) {
      statsText.textContent = '1 website blocked';
    } else {
      statsText.textContent = `${count} websites blocked`;
    }
  }

  function showMessage(text, type) {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.error-message, .success-message');
    existingMessages.forEach(msg => msg.remove());

    const message = document.createElement('div');
    message.className = type === 'error' ? 'error-message' : 'success-message';
    message.textContent = text;

    // Insert after the input group
    const inputGroup = document.querySelector('.input-group');
    inputGroup.parentNode.insertBefore(message, inputGroup.nextSibling);

    // Remove message after 3 seconds
    setTimeout(() => {
      message.remove();
    }, 3000);
  }

  function escapeHtml(unsafe) {
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
});