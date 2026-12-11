const ProposalContent = ({ proposal }) => (
    <div className="prose max-w-none">
      <h2 className="text-xl font-semibold text-gray-800 mb-2">Proposal Content</h2>
      <div
        className="text-gray-800 leading-relaxed"
        dangerouslySetInnerHTML={{ __html: proposal?.content || "" }}
      />
  
      {proposal?.detailed_content && (
        <>
          <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-2">
            Detailed Proposal (Milestones & Cost)
          </h3>
          <div
            className="text-gray-800 leading-relaxed border p-4 rounded-md bg-gray-50"
            dangerouslySetInnerHTML={{ __html: proposal.detailed_content }}
          />
        </>
      )}
    </div>
  );
  
  export default ProposalContent;