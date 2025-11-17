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
    // Get both dynamic and session rules to check for conflicts
    const [existingDynamicRules, existingSessionRules] = await Promise.all([
      chrome.declarativeNetRequest.getDynamicRules(),
      chrome.declarativeNetRequest.getSessionRules().catch(() => [])
    ]);

    // Remove all existing dynamic rules
    const dynamicRuleIds = existingDynamicRules.map(rule => rule.id);
    if (dynamicRuleIds.length > 0) {
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: dynamicRuleIds
      });
      console.log(`Removed ${dynamicRuleIds.length} existing dynamic rules`);
    }

    // Wait to ensure rules are cleared
    await new Promise(resolve => setTimeout(resolve, 200));

    // Find the highest existing rule ID to avoid conflicts
    const allExistingRules = [...existingSessionRules];
    const maxExistingId = allExistingRules.length > 0 
      ? Math.max(...allExistingRules.map(rule => rule.id))
      : 0;

    // Create new rules with safe IDs starting after existing ones
    const newRules = [];
    blockedSites.forEach((site, index) => {
      const ruleId = maxExistingId + index + 1000; // Use high IDs to avoid conflicts
      
      newRules.push({
        id: ruleId,
        priority: 1,
        action: { 
          type: 'block' 
        },
        condition: {
          urlFilter: `*://*.${site}/*`,
          resourceTypes: ['main_frame', 'sub_frame']
        }
      });
    });

    // Add the new rules if any exist
    if (newRules.length > 0) {
      await chrome.declarativeNetRequest.updateDynamicRules({
        addRules: newRules
      });
      console.log(`Successfully added ${newRules.length} blocking rules for ${blockedSites.length} sites`);
      console.log('Rule IDs used:', newRules.map(r => r.id));
    } else {
      console.log('No sites to block, all rules removed');
    }

  } catch (error) {
    console.error('Error updating blocking rules:', error);
    
    // Ultimate fallback: try to clear everything and use a simple approach
    try {
      console.log('Attempting fallback approach...');
      const allDynamicRules = await chrome.declarativeNetRequest.getDynamicRules();
      
      if (allDynamicRules.length > 0) {
        await chrome.declarativeNetRequest.updateDynamicRules({
          removeRuleIds: allDynamicRules.map(rule => rule.id)
        });
      }

      // Use timestamp-based IDs as last resort
      const timestamp = Date.now();
      const fallbackRules = blockedSites.map((site, index) => ({
        id: timestamp + index,
        priority: 1,
        action: { type: 'block' },
        condition: {
          urlFilter: `*://*.${site}/*`,
          resourceTypes: ['main_frame']
        }
      }));

      if (fallbackRules.length > 0) {
        await chrome.declarativeNetRequest.updateDynamicRules({
          addRules: fallbackRules
        });
        console.log('Fallback rules added successfully');
      }
    } catch (fallbackError) {
      console.error('Fallback approach failed:', fallbackError);
    }
  }
}

// Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
  // This will open the popup, no additional action needed
});