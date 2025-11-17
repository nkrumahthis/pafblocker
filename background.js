// Background script for PAF Blocker
chrome.runtime.onInstalled.addListener(async () => {
  console.log('PAF Blocker extension installed/updated');

  // Clear any existing rules on install/update to prevent conflicts
  await clearAllDynamicRules();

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

// Clear rules on startup to prevent conflicts from previous sessions
chrome.runtime.onStartup.addListener(async () => {
  console.log('PAF Blocker startup - clearing old rules');
  await clearAllDynamicRules();

  // Reload current blocked sites
  chrome.storage.sync.get(['blockedSites'], (result) => {
    if (result.blockedSites) {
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
    // Step 1: Clear ALL dynamic rules completely
    await clearAllDynamicRules();

    // Step 2: Wait for clearing to complete
    await new Promise(resolve => setTimeout(resolve, 300));

    // Step 3: Generate safe integer IDs starting from a simple base
    const baseId = Math.floor(Math.random() * 900) + 100; // Random number between 100-999

    const newRules = blockedSites.map((site, index) => ({
      id: parseInt(baseId + index), // Ensure it's an integer
      priority: 1,
      action: {
        type: 'block'
      },
      condition: {
        urlFilter: `*://*.${site}/*`,
        resourceTypes: ['main_frame', 'sub_frame']
      }
    }));

    // Step 4: Add new rules if any exist
    if (newRules.length > 0) {
      await chrome.declarativeNetRequest.updateDynamicRules({
        addRules: newRules
      });
      console.log(`Successfully added ${newRules.length} blocking rules`);
      console.log('Rule IDs used:', newRules.map(r => r.id));
    } else {
      console.log('No sites to block');
    }

  } catch (error) {
    console.error('Error updating blocking rules:', error);
    
    // Ultimate fallback: Use simple sequential IDs
    try {
      console.log('Attempting simple ID fallback...');
      await clearAllDynamicRules();

      // Wait longer before retry
      await new Promise(resolve => setTimeout(resolve, 500));

      // Use simple sequential IDs starting from 1
      const fallbackRules = blockedSites.map((site, index) => ({
        id: index + 1,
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
        console.log('Fallback rules added successfully with IDs:', fallbackRules.map(r => r.id));
      }
    } catch (fallbackError) {
      console.error('Fallback approach failed:', fallbackError);

      // Last resort: try session rules with simple IDs
      try {
        const sessionRules = blockedSites.map((site, index) => ({
          id: index + 1,
          priority: 1,
          action: { type: 'block' },
          condition: {
            urlFilter: `*://*.${site}/*`,
            resourceTypes: ['main_frame']
          }
        }));

        if (sessionRules.length > 0) {
          await chrome.declarativeNetRequest.updateSessionRules({
            addRules: sessionRules
          });
          console.log('Session rules added as last resort');
        }
      } catch (sessionError) {
        console.error('All approaches failed:', sessionError);
      }
    }
  }
}

// Helper function to aggressively clear all dynamic rules
async function clearAllDynamicRules() {
  try {
    const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
    if (existingRules.length > 0) {
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: existingRules.map(rule => rule.id)
      });
      console.log(`Cleared ${existingRules.length} existing dynamic rules`);
    }
  } catch (error) {
    console.error('Error clearing dynamic rules:', error);
  }
}

// Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
  // This will open the popup, no additional action needed
});