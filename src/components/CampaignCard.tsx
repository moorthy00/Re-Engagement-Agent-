interface CampaignCardProps {
  campaign: any;
}

export const CampaignCard = ({ campaign }: CampaignCardProps) => {
  const openRate = campaign.totalSent > 0 
    ? Math.round((campaign.openCount / campaign.totalSent) * 100) 
    : 0;

  return (
    <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <div className="p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-foreground truncate">{campaign.name}</h3>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            campaign.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
          }`}>
            {campaign.status}
          </span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground truncate">
          Target: {campaign.segmentTarget}
        </p>
      </div>
      <div className="bg-muted/50 px-5 py-3 border-t border-border">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Sent</p>
            <p className="mt-1 text-xl font-semibold text-foreground">{campaign.totalSent}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Opens</p>
            <p className="mt-1 text-xl font-semibold text-foreground">{campaign.openCount}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Rate</p>
            <p className="mt-1 text-xl font-semibold text-foreground">{openRate}%</p>
          </div>
        </div>
      </div>
    </div>
  );
};
