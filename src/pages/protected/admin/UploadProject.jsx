import React from 'react';
import { useParams } from 'react-router-dom';
import UploadProject from '../../../components/projects/UploadProject';

const AdminUploadProject = () => {
  const { userId } = useParams();

  return (
    <div>
      <UploadProject userId={userId} />
    </div>
  );
};

export default AdminUploadProject;


