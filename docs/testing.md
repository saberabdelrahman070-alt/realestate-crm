# EstatePro CRM - Manual Testing & Verification Checklist

Follow this chronologically ordered 17-step verification scenario to test the full CRM business loop, listings, agent approvals, lead assignments, scheduling viewings, follow-up timelines, and financial analytical updates.

---

## 17-Step Verification Checklist

### Step 1: Register as Client
1. Navigate to `/register`.
2. Select **Client Account**.
3. Fill in name, email, phone, password. Click **Sign Up**.
4. **Expected**: Instantly redirected to the **Client Dashboard Overview** showing empty states for saved, inquiries, and tours.

### Step 2: Register as Agent
1. Sign out of your client session.
2. Navigate to `/register`.
3. Select **Agent Profile**.
4. Fill in basic details plus Specialized Agent fields: bio, specialty focus, years of experience, and license key. Click **Sign Up**.
5. **Expected**: Redirected to the Agent verification page indicating that the profile is **PENDING** admin approval. Full CRUD and leads are locked.

### Step 3: Login as Admin
1. Sign out of your agent session.
2. Navigate to `/login`.
3. Log in with the pre-seeded admin credentials:
   * **Email**: `admin@realestatecrm.dev`
   * **Password**: `Admin123456`
4. **Expected**: Redirected to the **Agency Administrative Cockpit** panel.

### Step 4: Admin Approves Agent
1. In the admin dashboard sidebar, click **Agent Approvals**.
2. Locate the new pending agent in the list. Click **Approve Application**.
3. **Expected**: Status updates to `APPROVED`. If you log back into that agent account, the pending screen is removed and the full pipeline is unlocked.

### Step 5: Agent Creates Property
1. Log out of admin, log back in as your newly approved Agent.
2. Click **My Properties** -> **Add New Property**.
3. Complete the Zod-validated property form (prices, sizes, location, category). Click **Publish Listing**.
4. **Expected**: Listing is successfully created and appears in your properties table with a status of `PENDING`.

### Step 6: Admin Approves Property
1. Log back in as Admin (`admin@realestatecrm.dev`).
2. Click **All Properties** in the sidebar.
3. Locate the pending listing from the agent. Click **Approve Listing**.
4. **Expected**: Property status changes to `APPROVED`.

### Step 7: Public Visitor Views Approved Property
1. Navigate to the public properties catalog at `/properties`.
2. Locate your approved property in the grid search cards. Click **Details**.
3. **Expected**: Full specifications, images, and assigned agent profile details load with 0 delay.

### Step 8: Client Saves Property
1. Log in as your created Client.
2. View the details page of your approved property. Click the **Save Property** toggle button.
3. **Expected**: Button changes color to red "Saved". Navigate to your Client Dashboard -> **Saved Properties** to verify it appears in the grid.

### Step 9: Client Submits Inquiry
1. On the property details page, locate the **Quick Agent Inquiry** form.
2. Fill in your name, email, phone, message. Click **Send Inquiry**.
3. **Expected**: Success modal displays. The lead is captured and automatically assigned to the property agent in the database.

### Step 10: Admin Assigns Lead to Agent
1. Log back in as Admin. Click **Inquiries / Leads** in the sidebar.
2. Locate the new lead. In the **Assigned Agent Delegator** dropdown select another agent (e.g. `Michael Scott`).
3. **Expected**: The lead's assigned agent is updated inline.

### Step 11: Agent Updates Lead Status
1. Log in as the assigned Agent.
2. Click **Assigned Leads** -> click **Manage Lead** on the target client lead.
3. In the right side panel **Update Lead Stage** dropdown, change stage from `NEW` to `CONTACTED`.
4. **Expected**: Status badge changes to `CONTACTED`. An automatic status-change follow-up note is posted to the CRM timeline.

### Step 12: Client Requests Viewing
1. Log in as Client. View the details page of your saved property.
2. Under the **Book Property Viewing** form, select a future date/time and write a tour note. Click **Book Viewing**.
3. **Expected**: Success alert loads. A viewing appointment and backed lead are created transactionally.

### Step 13: Agent Sees Appointment
1. Log in as the assigned Agent.
2. Click **Scheduled Viewings** in the sidebar.
3. **Expected**: Client tour slot appears in the table with dates, times, and client contact details.

### Step 14: Agent Adds Follow-Up Note
1. Click **Assigned Leads** -> click **Manage Lead** on the target client lead.
2. In the right side panel **Add Follow-Up Log** form, type a call note and pick a next contact date. Click **Add Timeline Note**.
3. **Expected**: Note appears at the top of the CRM timeline.

### Step 15: Agent Closes Lead
1. In the **Update Lead Stage** dropdown, select **Closed Deal 🎉**. Confirm the alert modal.
2. **Expected**: Lead status updates to `CLOSED`.

### Step 16: Deal Record is Created
1. Navigate to the agent's **Deals Pipeline** or **My Analytics** tabs.
2. **Expected**: A financial deal log is generated, the agent's commission estimate is calculated, and the target property status is set to `SOLD` or `RENTED`.

### Step 17: Admin Analytics Update
1. Log back in as Admin.
2. Review the administrative overview widgets and click **Agency Analytics**.
3. **Expected**: Closed deals count is incremented, total sales value is updated, and the estimated agency revenue is calculated based on commission values.
