// Background script for PAF Blocker
chrome.runtime.onInstalled.addListener(() => {
  // Initialize with some default blocked sites
  const defaultBlockedSites = [
    'facebook.com',
    'twitter.com',
    'instagram.com',
    'youtube.com'
  ];
  
  chrome.storage.sync.get(['blockedSites'], (result) => {
    if (!result.blockedSites) {
      chrome.storage.sync.set({ blockedSites: defaultBlockedSites });
      updateBlockingRules(defaultBlockedSites);
    } else {
      updateBlockingRules(result.blockedSites);
    }
  });
});

// Listen for storage changes to update blocking rules
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'sync' && changes.blockedSites) {
    updateBlockingRules(changes.blockedSites.newValue || []);
  }
});

// Function to update the declarative net request rules
async function updateBlockingRules(blockedSites) {
  try {
    // Remove existing rules
    const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
    const ruleIdsToRemove = existingRules.map(rule => rule.id);
    
    if (ruleIdsToRemove.length > 0) {
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: ruleIdsToRemove
      });
    }

    // Create new rules for blocked sites
    const newRules = blockedSites.map((site, index) => ({
      id: index + 1,
      priority: 1,
      action: { 
        type: 'block' 
      },
      condition: {
        urlFilter: `*://*.${site}/*`,
        resourceTypes: ['main_frame']
      }
    }));

    // Add the new rules
    if (newRules.length > 0) {
      await chrome.declarativeNetRequest.updateDynamicRules({
        addRules: newRules
      });
    }

    console.log(`Updated blocking rules for ${blockedSites.length} sites`);
  } catch (error) {
    console.error('Error updating blocking rules:', error);
  }
}

// Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
  // This will open the popup, no additional action needed
});