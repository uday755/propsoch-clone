import axios from "axios";

const BASE_URL = "https://api.propsoch.com/be/v2/api/project/getProjects";

export async function fetchProjects(page = 1) {
  const response = await axios.get(BASE_URL, {
    params: {
      currentPage: page,
    },
  });

  if (response.data.success) {
    return response.data.data;
  }
  throw new Error("Failed to fetch projects");
}

export async function fetchAllProjects(onProgress) {
  // Fetch first page to get totalPages
  const firstPage = await fetchProjects(1);
  const totalPages = firstPage.totalPages;
  let allProjects = [...firstPage.projects];

  if (onProgress) onProgress(1, totalPages, allProjects.length);

  // Fetch remaining pages in batches of 5 to avoid overwhelming the API
  for (let i = 2; i <= totalPages; i += 5) {
    const batch = [];
    for (let j = i; j < Math.min(i + 5, totalPages + 1); j++) {
      batch.push(fetchProjects(j));
    }
    const results = await Promise.all(batch);
    for (const result of results) {
      allProjects.push(...result.projects);
    }
    if (onProgress)
      onProgress(Math.min(i + 4, totalPages), totalPages, allProjects.length);
  }

  return {
    projects: allProjects,
    totalProjects: firstPage.totalProjects,
    totalPages,
  };
}
