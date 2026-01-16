import React from 'react';
import { useParams } from 'react-router-dom';
import CreateListing from '../../../components/listings/CreateListing';

const AdminCreateListing = () => {
  const { userId } = useParams();

  return (
    <div>
      <CreateListing userId={userId} />
    </div>
  );
};

export default AdminCreateListing;


