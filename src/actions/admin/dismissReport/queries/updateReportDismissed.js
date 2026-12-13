const { submitQuery } = require("~root/lib/database");

const updateReportDismissed = ({ reportId, moderatorId }) => submitQuery`
    UPDATE listing_reports
    SET
      status = 'dismissed',
      resolved_by = ${moderatorId},
      resolved_at = NOW()
    WHERE listing_report_id = ${reportId}
    AND status = 'open'
`;

module.exports = updateReportDismissed;
